"""
Hybrid Recommendation Engine
─────────────────────────────
Content-Based Filtering using TF-IDF vectors and Cosine Similarity.
Optional semantic embeddings via Sentence Transformers.
Weighted hybrid ranking blending relevance, eco score, and popularity.
"""
from __future__ import annotations

from collections import Counter
from typing import Any

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import MinMaxScaler


class HybridRecommender:
    """Content-based recommendation engine with TF-IDF + optional semantic embeddings."""

    def __init__(self) -> None:
        self.products: list[dict[str, Any]] = []
        self.product_index: dict[str, int] = {}
        self.vectorizer = TfidfVectorizer(
            stop_words="english",
            min_df=1,
            max_features=12000,
            ngram_range=(1, 2),
        )
        self.tfidf_matrix = None
        self.semantic_embeddings = None
        self.semantic_ready = False
        self.tfidf_ready = False

    def fit(
        self,
        products: list[dict[str, Any]],
        semantic_model_name: str,
        enable_semantic: bool = True,
    ) -> None:
        """Fit TF-IDF and optional semantic embeddings on the product corpus."""
        self.products = products
        self.product_index = {p["id"]: idx for idx, p in enumerate(products)}
        corpus = [p.get("search_text") or p["title"] for p in products]

        # TF-IDF vectorization
        self.tfidf_matrix = self.vectorizer.fit_transform(corpus) if corpus else None
        self.tfidf_ready = self.tfidf_matrix is not None

        # Semantic embeddings (optional, GPU-heavy)
        self.semantic_embeddings = None
        self.semantic_ready = False
        if enable_semantic and corpus:
            try:
                from sentence_transformers import SentenceTransformer
                model = SentenceTransformer(semantic_model_name)
                self.semantic_embeddings = model.encode(
                    corpus, show_progress_bar=False, normalize_embeddings=True
                )
                self.semantic_ready = True
            except Exception:
                self.semantic_embeddings = None
                self.semantic_ready = False

    def _base_scores(self) -> np.ndarray:
        """Compute normalized base quality scores from eco, rating, and review count."""
        if not self.products:
            return np.array([])
        eco = np.array([p.get("eco_score", 0) for p in self.products], dtype=float)
        rating = np.array([p.get("rating") or 0 for p in self.products], dtype=float)
        reviews = np.array([np.log1p(p.get("review_count") or 0) for p in self.products], dtype=float)
        matrix = np.vstack([eco, rating, reviews]).T
        return MinMaxScaler().fit_transform(matrix).mean(axis=1)

    def _rank(
        self,
        indices: np.ndarray,
        relevance: np.ndarray,
        category: str | None = None,
        max_price: float | None = None,
        min_rating: float | None = None,
        sustainability: float = 0.5,
    ) -> list[tuple[int, float]]:
        """Rank candidate products using weighted hybrid scoring."""
        base = self._base_scores()
        ranked: list[tuple[int, float]] = []
        for local_pos, idx in enumerate(indices):
            p = self.products[int(idx)]
            if category and p["category"].lower() != category.lower():
                continue
            if max_price is not None and p.get("price") is not None and p["price"] > max_price:
                continue
            if min_rating is not None and (p.get("rating") or 0) < min_rating:
                continue
            eco_w = np.clip(sustainability, 0, 1)
            score = (
                0.50 * relevance[local_pos]
                + 0.25 * base[int(idx)]
                + 0.25 * eco_w * p["eco_score"] / 100
            )
            ranked.append((int(idx), float(score)))
        return sorted(ranked, key=lambda x: x[1], reverse=True)

    def search(
        self,
        query: str,
        limit: int = 24,
        sort: str = "relevance",
        category: str | None = None,
        max_price: float | None = None,
        min_rating: float | None = None,
        sustainability: float = 0.65,
    ) -> list[dict[str, Any]]:
        """Search products by query using TF-IDF cosine similarity."""
        if not self.products:
            return []
        query = (query or "").strip()
        if query and self.tfidf_matrix is not None:
            query_vec = self.vectorizer.transform([query])
            relevance = cosine_similarity(query_vec, self.tfidf_matrix).ravel()
        else:
            relevance = self._base_scores()
        candidate_indices = np.argsort(relevance)[::-1][:max(limit * 8, 80)]
        ranked = self._rank(
            candidate_indices, relevance[candidate_indices],
            category, max_price, min_rating, sustainability,
        )
        return self._sort_results(ranked[:max(limit, 1)], sort)

    def similar(self, product_id: str, limit: int = 10) -> list[dict[str, Any]]:
        """Find similar products using content-based cosine similarity."""
        if product_id not in self.product_index or self.tfidf_matrix is None:
            return []
        idx = self.product_index[product_id]
        tfidf_scores = cosine_similarity(self.tfidf_matrix[idx], self.tfidf_matrix).ravel()
        scores = tfidf_scores
        if self.semantic_ready and self.semantic_embeddings is not None:
            semantic_scores = np.dot(self.semantic_embeddings, self.semantic_embeddings[idx])
            scores = (0.6 * tfidf_scores) + (0.4 * semantic_scores)
        scores[idx] = -1
        candidate_indices = np.argsort(scores)[::-1][:max(limit * 5, 30)]
        ranked = self._rank(candidate_indices, scores[candidate_indices], category=None)
        return self._with_reasons(ranked[:limit])

    def budget(self, max_price: float, limit: int = 24) -> list[dict[str, Any]]:
        """Find best eco-value products within budget."""
        candidates = []
        for idx, p in enumerate(self.products):
            price = p.get("price")
            if price is not None and price <= max_price:
                value = (
                    (p["eco_score"] / 100)
                    + ((p.get("rating") or 0) / 5)
                    + min(np.log1p(p.get("review_count") or 0) / 8, 1)
                )
                value = value / max(price, 1)
                candidates.append((idx, float(value)))
        return self._with_reasons(sorted(candidates, key=lambda x: x[1], reverse=True)[:limit])

    def trending(self, limit: int = 18) -> list[dict[str, Any]]:
        """Get trending products by composite popularity score."""
        ranked = []
        for idx, p in enumerate(self.products):
            score = (
                p["eco_score"] * 0.45
                + (p.get("rating") or 0) * 10
                + min(np.log1p(p.get("review_count") or 0) * 6, 40)
            )
            ranked.append((idx, float(score)))
        return self._with_reasons(sorted(ranked, key=lambda x: x[1], reverse=True)[:limit])

    def category(self, name: str, limit: int = 24) -> list[dict[str, Any]]:
        """Get top products in a specific category."""
        ranked = [
            (idx, p["eco_score"] + (p.get("rating") or 0) * 5)
            for idx, p in enumerate(self.products)
            if p["category"].lower() == name.lower()
        ]
        return self._with_reasons(sorted(ranked, key=lambda x: x[1], reverse=True)[:limit])

    def categories(self) -> list[str]:
        """Get all unique categories sorted by frequency."""
        counts = Counter(p["category"] for p in self.products)
        return [cat for cat, _ in counts.most_common()]

    def analytics(self) -> dict[str, Any]:
        """Compute full analytics dashboard data."""
        categories_data = []
        for cat in self.categories():
            items = [p for p in self.products if p["category"] == cat]
            categories_data.append({
                "name": cat,
                "count": len(items),
                "avgEco": round(float(np.mean([p["eco_score"] for p in items])), 2),
            })

        price_vs_rating = [
            {
                "price": p.get("price"),
                "rating": p.get("rating"),
                "ecoScore": p["eco_score"],
                "category": p["category"],
            }
            for p in self.products
            if p.get("price") is not None and p.get("rating") is not None
        ][:500]

        keyword_counts = Counter()
        for p in self.products:
            keyword_counts.update(p.get("sustainability_signals", {}).get("matches", []))

        eco_count = sum(1 for p in self.products if p.get("is_eco_friendly", False))
        avg_eco = round(float(np.mean([p["eco_score"] for p in self.products])), 2) if self.products else 0

        confidence = [
            {"range": "High", "count": sum(1 for p in self.products if p.get("confidence", 0) >= 0.75)},
            {"range": "Medium", "count": sum(1 for p in self.products if 0.5 <= p.get("confidence", 0) < 0.75)},
            {"range": "Exploratory", "count": sum(1 for p in self.products if p.get("confidence", 0) < 0.5)},
        ]

        # Estimate carbon saved (kg CO2 per product swap)
        carbon_saved = sum(p["eco_score"] * 0.015 for p in self.products if p.get("is_eco_friendly"))

        return {
            "total_products": len(self.products),
            "eco_friendly_count": eco_count,
            "avg_eco_score": avg_eco,
            "categories": categories_data,
            "avg_eco_score_by_category": categories_data,
            "price_vs_rating": price_vs_rating,
            "top_sustainable_categories": sorted(categories_data, key=lambda x: x["avgEco"], reverse=True)[:8],
            "recommendation_confidence": confidence,
            "sustainability_keywords": [
                {"name": k, "count": v} for k, v in keyword_counts.most_common()
            ],
            "carbon_saved_estimate": round(carbon_saved, 1),
        }

    def _sort_results(self, ranked: list[tuple[int, float]], sort: str) -> list[dict[str, Any]]:
        if sort == "price_asc":
            ranked = sorted(ranked, key=lambda x: self.products[x[0]].get("price") or float("inf"))
        elif sort == "rating":
            ranked = sorted(ranked, key=lambda x: self.products[x[0]].get("rating") or 0, reverse=True)
        elif sort == "eco":
            ranked = sorted(ranked, key=lambda x: self.products[x[0]].get("eco_score") or 0, reverse=True)
        elif sort == "value":
            ranked = sorted(
                ranked,
                key=lambda x: (self.products[x[0]].get("eco_score") or 0) / max(self.products[x[0]].get("price") or 1, 1),
                reverse=True,
            )
        return self._with_reasons(ranked)

    def _with_reasons(self, ranked: list[tuple[int, float]]) -> list[dict[str, Any]]:
        output = []
        for idx, score in ranked:
            product = dict(self.products[idx])
            reasons = []
            matches = product.get("sustainability_signals", {}).get("matches", [])
            if matches:
                reasons.append("Sustainability signals: " + ", ".join(
                    str(m).replace("_", " ") for m in matches[:3]
                ))
            if product.get("rating"):
                reasons.append(f"Rated {product['rating']:.1f}/5 by shoppers")
            if product.get("price") is not None:
                reasons.append("Strong price-to-eco-score fit")
            product["why_recommended"] = reasons or ["Ranked by content similarity and eco score"]
            product["similarity"] = round(float(score), 4)
            output.append(product)
        return output
