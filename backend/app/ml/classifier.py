"""
Eco-Friendly Classification Model
──────────────────────────────────
Random Forest classifier that predicts whether a product is eco-friendly.
Features are extracted from product metadata:
  • keyword_signal_count — count of eco keyword matches
  • rating_normalized — 0–1
  • review_log — log1p of review count
  • price_normalized — 0–1 (capped at 500)
  • description_length — word count, capped
  • has_organic, has_recycled, has_reusable, has_biodegradable — binary flags

Can optionally use XGBoost when available.
"""
from __future__ import annotations

from pathlib import Path
from typing import Any

import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

FEATURE_NAMES = [
    "keyword_signal_count",
    "rating_normalized",
    "review_log",
    "price_normalized",
    "description_length",
    "has_organic",
    "has_recycled",
    "has_reusable",
    "has_biodegradable",
    "has_plastic_free",
    "has_energy_efficient",
]

MODEL_PATH = Path(__file__).parent.parent.parent.parent / "ml_models" / "eco_classifier.joblib"


def _extract_features(product: dict[str, Any]) -> np.ndarray:
    """Extract ML features from a product dict."""
    signals = product.get("sustainability_signals", {})
    matches = signals.get("matches", [])

    features = [
        len(matches),  # keyword_signal_count
        (product.get("rating") or 0) / 5.0,  # rating_normalized
        np.log1p(product.get("review_count") or 0),  # review_log
        min((product.get("price") or 0) / 500.0, 1.0),  # price_normalized
        min(len(product.get("description", "").split()), 200) / 200.0,  # description_length
        1.0 if "organic" in matches else 0.0,
        1.0 if "recycled" in matches else 0.0,
        1.0 if "reusable" in matches else 0.0,
        1.0 if "biodegradable" in matches else 0.0,
        1.0 if "plastic_free" in matches else 0.0,
        1.0 if "energy_efficient" in matches else 0.0,
    ]
    return np.array(features, dtype=float)


class EcoClassifier:
    """Random Forest classifier for eco-friendly product prediction."""

    def __init__(self) -> None:
        self.model: RandomForestClassifier | None = None
        self.accuracy: float | None = None
        self.is_ready = False
        self._try_load()

    def _try_load(self) -> None:
        """Try to load a pre-trained model from disk."""
        if MODEL_PATH.exists():
            try:
                self.model = joblib.load(MODEL_PATH)
                self.is_ready = True
            except Exception:
                self.model = None
                self.is_ready = False

    def train(self, products: list[dict[str, Any]]) -> dict[str, Any]:
        """
        Train the classifier on product data.
        Labels are derived from eco_score threshold (>=55 = eco-friendly).
        """
        if len(products) < 20:
            raise ValueError("Need at least 20 products to train the classifier")

        X = np.array([_extract_features(p) for p in products])
        y = np.array([1 if p.get("eco_score", 0) >= 55 else 0 for p in products])

        # Ensure we have both classes
        if len(set(y)) < 2:
            raise ValueError("Dataset must contain both eco-friendly and non-eco products")

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )

        # Try XGBoost first, fall back to Random Forest
        try:
            from xgboost import XGBClassifier
            self.model = XGBClassifier(
                n_estimators=150,
                max_depth=6,
                learning_rate=0.1,
                random_state=42,
                use_label_encoder=False,
                eval_metric="logloss",
            )
        except ImportError:
            self.model = RandomForestClassifier(
                n_estimators=150,
                max_depth=8,
                min_samples_split=5,
                min_samples_leaf=2,
                random_state=42,
                n_jobs=-1,
            )

        self.model.fit(X_train, y_train)
        y_pred = self.model.predict(X_test)
        self.accuracy = float(accuracy_score(y_test, y_pred))
        self.is_ready = True

        # Save model to disk
        MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
        joblib.dump(self.model, MODEL_PATH)

        return {
            "status": "trained",
            "accuracy": round(self.accuracy, 4),
            "features": FEATURE_NAMES,
            "samples_trained": len(X_train),
        }

    def predict(self, product: dict[str, Any]) -> dict[str, Any]:
        """Predict if a product is eco-friendly."""
        if not self.is_ready or self.model is None:
            # Fallback to rule-based
            eco_score = product.get("eco_score", 0)
            return {
                "is_eco_friendly": eco_score >= 55,
                "probability": min(eco_score / 100, 1.0),
                "features_used": {name: 0 for name in FEATURE_NAMES},
            }

        features = _extract_features(product)
        prediction = self.model.predict(features.reshape(1, -1))[0]
        proba = self.model.predict_proba(features.reshape(1, -1))[0]

        return {
            "is_eco_friendly": bool(prediction),
            "probability": round(float(max(proba)), 4),
            "features_used": {
                name: round(float(val), 4)
                for name, val in zip(FEATURE_NAMES, features)
            },
        }

    def predict_from_text(
        self,
        title: str,
        description: str = "",
        price: float | None = None,
        rating: float | None = None,
        review_count: int = 0,
    ) -> dict[str, Any]:
        """Predict from raw text inputs (builds a temporary product dict)."""
        from app.data.loader import _eco_score

        search_text = f"{title}. {description}"
        eco_score, signals = _eco_score(search_text, rating, review_count)

        product = {
            "title": title,
            "description": description,
            "price": price,
            "rating": rating,
            "review_count": review_count,
            "eco_score": eco_score,
            "sustainability_signals": signals,
        }
        return self.predict(product)
