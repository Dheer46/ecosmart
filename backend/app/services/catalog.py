"""
Catalog Service — Orchestrates data loading, ML models, and business logic.
"""
from __future__ import annotations

from app.core.config import get_settings
from app.data.loader import DatasetLoader, DatasetState
from app.ml.recommender import HybridRecommender
from app.ml.classifier import EcoClassifier


class CatalogService:
    """Central service that manages dataset state, recommendations, and classification."""

    def __init__(self) -> None:
        self.settings = get_settings()
        self.loader = DatasetLoader()
        self.recommender = HybridRecommender()
        self.classifier = EcoClassifier()
        self.state = DatasetState()

    def startup(self) -> None:
        """Called on application startup — loads dataset and fits models."""
        self.resync()
        # Auto-train classifier if we have enough data
        if len(self.state.products) >= 20 and not self.classifier.is_ready:
            try:
                self.classifier.train(self.state.products)
            except Exception:
                pass

    def resync(self) -> DatasetState:
        """Re-download and reprocess the Kaggle dataset."""
        self.state = self.loader.sync()
        self.recommender.fit(
            self.state.products,
            semantic_model_name=self.settings.semantic_model,
            enable_semantic=self.settings.enable_semantic_embeddings,
        )
        return self.state

    def load_uploaded(self, file_path: str) -> DatasetState:
        """Load a user-uploaded CSV file."""
        self.state = self.loader.load_uploaded(file_path)
        self.recommender.fit(
            self.state.products,
            semantic_model_name=self.settings.semantic_model,
            enable_semantic=self.settings.enable_semantic_embeddings,
        )
        return self.state

    def rebuild_embeddings(self) -> None:
        """Rebuild TF-IDF and semantic embeddings."""
        self.recommender.fit(
            self.state.products,
            semantic_model_name=self.settings.semantic_model,
            enable_semantic=self.settings.enable_semantic_embeddings,
        )

    def train_classifier(self) -> dict:
        """Train the eco-friendly classifier on current dataset."""
        return self.classifier.train(self.state.products)


catalog_service = CatalogService()
