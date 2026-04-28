"""
EcoSmart API — FastAPI Application
═══════════════════════════════════
Full-stack backend for eco-friendly product recommendations.

Routes:
  /api/products         — Search & filter products
  /api/recommend/{id}   — Content-based similar products
  /api/predict          — ML eco-friendly classification
  /api/eco-score        — Fuzzy logic sustainability scoring
  /api/compare          — Compare products side-by-side
  /api/sentiment        — NLP review sentiment analysis
  /api/train-model      — Retrain ML classifier
  /api/upload-dataset   — Upload new CSV dataset
  /api/analytics        — Dashboard analytics data
  /api/admin/status     — System status
"""
from __future__ import annotations

import shutil
import tempfile
from pathlib import Path

from fastapi import FastAPI, HTTPException, Query, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.models.schemas import (
    AdminStatus,
    Analytics,
    CompareRequest,
    CompareResponse,
    EcoScoreRequest,
    EcoScoreResponse,
    PredictRequest,
    PredictResponse,
    Product,
    ProductList,
    Recommendation,
    SentimentRequest,
    SentimentResponse,
    TrainResponse,
)
from app.services.catalog import catalog_service
from app.ml.fuzzy_scorer import compute_eco_score
from app.ml.sentiment import analyze_sentiment

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    description="AI-powered eco-friendly product recommendation engine",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Lifecycle ────────────────────────────────────────────────────────────────

@app.on_event("startup")
def startup() -> None:
    catalog_service.startup()


# ── Health ───────────────────────────────────────────────────────────────────

@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


# ── Products & Search ────────────────────────────────────────────────────────

@app.get("/api/products", response_model=ProductList)
def products(
    q: str = "",
    category: str | None = None,
    max_price: float | None = None,
    min_rating: float | None = None,
    sort: str = "relevance",
    limit: int = Query(default=24, ge=1, le=100),
) -> ProductList:
    items = catalog_service.recommender.search(
        q, limit=limit, sort=sort,
        category=category, max_price=max_price, min_rating=min_rating,
    )
    prices = [p.get("price") for p in catalog_service.state.products if p.get("price") is not None]
    return ProductList(
        items=items,
        total=len(catalog_service.state.products),
        categories=catalog_service.recommender.categories(),
        price_range={"min": min(prices) if prices else None, "max": max(prices) if prices else None},
    )


@app.get("/api/product/{product_id}", response_model=Product)
def product(product_id: str) -> Product:
    for item in catalog_service.state.products:
        if item["id"] == product_id:
            return item
    raise HTTPException(status_code=404, detail="Product not found")


@app.get("/api/recommend/{product_id}", response_model=list[Recommendation])
def recommend(product_id: str, limit: int = Query(default=10, ge=1, le=30)) -> list[Recommendation]:
    return catalog_service.recommender.similar(product_id, limit=limit)


@app.get("/api/search", response_model=list[Recommendation])
def search(
    q: str = "",
    sort: str = "relevance",
    limit: int = Query(default=24, ge=1, le=100),
) -> list[Recommendation]:
    return catalog_service.recommender.search(q, limit=limit, sort=sort)


@app.get("/api/budget", response_model=list[Recommendation])
def budget(
    max: float = Query(..., gt=0),
    limit: int = Query(default=24, ge=1, le=100),
) -> list[Recommendation]:
    return catalog_service.recommender.budget(max, limit=limit)


@app.get("/api/category/{name}", response_model=list[Recommendation])
def category(name: str, limit: int = Query(default=24, ge=1, le=100)) -> list[Recommendation]:
    return catalog_service.recommender.category(name, limit=limit)


@app.get("/api/trending", response_model=list[Recommendation])
def trending(limit: int = Query(default=18, ge=1, le=100)) -> list[Recommendation]:
    return catalog_service.recommender.trending(limit=limit)


# ── ML Endpoints ─────────────────────────────────────────────────────────────

@app.post("/api/predict", response_model=PredictResponse)
def predict(req: PredictRequest) -> PredictResponse:
    """Predict if a product is eco-friendly using the trained classifier."""
    result = catalog_service.classifier.predict_from_text(
        title=req.title,
        description=req.description,
        price=req.price,
        rating=req.rating,
        review_count=req.review_count,
    )
    return PredictResponse(**result)


@app.post("/api/eco-score", response_model=EcoScoreResponse)
def eco_score(req: EcoScoreRequest) -> EcoScoreResponse:
    """Compute sustainability score using fuzzy logic inference."""
    result = compute_eco_score(
        carbon_footprint=req.carbon_footprint,
        recyclability=req.recyclability,
        durability=req.durability,
        reusability=req.reusability,
        price_efficiency=req.price_efficiency,
    )
    return EcoScoreResponse(**result)


@app.post("/api/compare", response_model=CompareResponse)
def compare(req: CompareRequest) -> CompareResponse:
    """Compare multiple products side-by-side."""
    found = []
    for pid in req.product_ids:
        for item in catalog_service.state.products:
            if item["id"] == pid:
                found.append(item)
                break
    if len(found) < 2:
        raise HTTPException(status_code=404, detail="Need at least 2 valid product IDs")

    winner = max(found, key=lambda p: p["eco_score"])
    analysis = {
        "eco_scores": {p["id"]: p["eco_score"] for p in found},
        "ratings": {p["id"]: p.get("rating") for p in found},
        "prices": {p["id"]: p.get("price") for p in found},
        "best_eco": winner["id"],
        "best_value": min(
            [p for p in found if p.get("price")],
            key=lambda p: (p.get("price") or float("inf")) / max(p["eco_score"], 1),
            default=winner,
        )["id"],
    }
    return CompareResponse(products=found, winner_id=winner["id"], analysis=analysis)


@app.post("/api/sentiment", response_model=SentimentResponse)
def sentiment(req: SentimentRequest) -> SentimentResponse:
    """Analyze sentiment of product review text using NLP."""
    result = analyze_sentiment(req.text)
    return SentimentResponse(**result)


# ── Admin & Training ────────────────────────────────────────────────────────

@app.get("/api/analytics", response_model=Analytics)
def analytics() -> Analytics:
    return catalog_service.recommender.analytics()


def _status() -> AdminStatus:
    state = catalog_service.state
    return AdminStatus(
        dataset_path=state.dataset_path,
        files_loaded=state.files_loaded,
        rows_loaded=state.rows_loaded,
        products_loaded=len(state.products),
        columns=state.columns,
        semantic_ready=catalog_service.recommender.semantic_ready,
        tfidf_ready=catalog_service.recommender.tfidf_ready,
        classifier_ready=catalog_service.classifier.is_ready,
        classifier_accuracy=catalog_service.classifier.accuracy,
    )


@app.get("/api/admin/status", response_model=AdminStatus)
def admin_status() -> AdminStatus:
    return _status()


@app.post("/api/admin/resync", response_model=AdminStatus)
def admin_resync() -> AdminStatus:
    catalog_service.resync()
    return _status()


@app.post("/api/admin/rebuild-embeddings", response_model=AdminStatus)
def admin_rebuild_embeddings() -> AdminStatus:
    catalog_service.rebuild_embeddings()
    return _status()


@app.post("/api/train-model", response_model=TrainResponse)
def train_model() -> TrainResponse:
    """Retrain the ML classifier on current dataset."""
    result = catalog_service.train_classifier()
    return TrainResponse(**result)


@app.post("/api/upload-dataset", response_model=AdminStatus)
async def upload_dataset(file: UploadFile = File(...)) -> AdminStatus:
    """Upload a new CSV dataset and reprocess."""
    if not file.filename or not file.filename.endswith((".csv", ".xlsx")):
        raise HTTPException(status_code=400, detail="Only CSV and XLSX files are supported")

    upload_dir = Path(tempfile.gettempdir()) / "ecosmart_uploads"
    upload_dir.mkdir(parents=True, exist_ok=True)
    dest = upload_dir / file.filename

    with open(dest, "wb") as f:
        shutil.copyfileobj(file.file, f)

    catalog_service.load_uploaded(str(dest))
    # Auto-retrain classifier
    try:
        catalog_service.train_classifier()
    except Exception:
        pass

    return _status()


@app.post("/api/admin/retrain", response_model=AdminStatus)
def admin_retrain() -> AdminStatus:
    catalog_service.rebuild_embeddings()
    try:
        catalog_service.train_classifier()
    except Exception:
        pass
    return _status()
