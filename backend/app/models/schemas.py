"""Pydantic schemas for all API request/response models."""
from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field


# ── Product ──────────────────────────────────────────────────────────────────

class Product(BaseModel):
    id: str
    title: str
    description: str = ""
    category: str = "Uncategorized"
    price: float | None = None
    rating: float | None = None
    review_count: int = 0
    image_url: str | None = None
    product_url: str | None = None
    eco_score: float = 0
    confidence: float = 0
    is_eco_friendly: bool = False
    sentiment_score: float | None = None
    sustainability_signals: dict[str, Any] = Field(default_factory=dict)
    raw: dict[str, Any] = Field(default_factory=dict)


class Recommendation(Product):
    why_recommended: list[str] = Field(default_factory=list)
    similarity: float = 0


class ProductList(BaseModel):
    items: list[Recommendation]
    total: int
    categories: list[str]
    price_range: dict[str, float | None]


# ── Eco Score ────────────────────────────────────────────────────────────────

class EcoScoreRequest(BaseModel):
    carbon_footprint: float = Field(ge=0, le=100, description="0=low footprint, 100=high")
    recyclability: float = Field(ge=0, le=100)
    durability: float = Field(ge=0, le=100)
    reusability: float = Field(ge=0, le=100)
    price_efficiency: float = Field(ge=0, le=100)


class EcoScoreResponse(BaseModel):
    eco_score: float
    grade: str
    breakdown: dict[str, float]


# ── Predict ──────────────────────────────────────────────────────────────────

class PredictRequest(BaseModel):
    title: str
    description: str = ""
    price: float | None = None
    rating: float | None = None
    review_count: int = 0


class PredictResponse(BaseModel):
    is_eco_friendly: bool
    probability: float
    features_used: dict[str, float]


# ── Compare ──────────────────────────────────────────────────────────────────

class CompareRequest(BaseModel):
    product_ids: list[str] = Field(min_length=2, max_length=4)


class CompareResponse(BaseModel):
    products: list[Product]
    winner_id: str
    analysis: dict[str, Any]


# ── Sentiment ────────────────────────────────────────────────────────────────

class SentimentRequest(BaseModel):
    text: str


class SentimentResponse(BaseModel):
    polarity: float
    subjectivity: float
    label: str


# ── Admin ────────────────────────────────────────────────────────────────────

class AdminStatus(BaseModel):
    dataset_path: str | None = None
    files_loaded: list[str] = Field(default_factory=list)
    rows_loaded: int = 0
    products_loaded: int = 0
    columns: list[str] = Field(default_factory=list)
    semantic_ready: bool = False
    tfidf_ready: bool = False
    classifier_ready: bool = False
    classifier_accuracy: float | None = None


class TrainResponse(BaseModel):
    status: str
    accuracy: float
    features: list[str]
    samples_trained: int


# ── Analytics ────────────────────────────────────────────────────────────────

class Analytics(BaseModel):
    total_products: int
    eco_friendly_count: int = 0
    avg_eco_score: float = 0
    categories: list[dict[str, Any]]
    avg_eco_score_by_category: list[dict[str, Any]]
    price_vs_rating: list[dict[str, Any]]
    top_sustainable_categories: list[dict[str, Any]]
    recommendation_confidence: list[dict[str, Any]]
    sustainability_keywords: list[dict[str, Any]]
    carbon_saved_estimate: float = 0
