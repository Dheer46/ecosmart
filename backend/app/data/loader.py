"""
Dataset Loader — Downloads Kaggle dataset and preprocesses into product dicts.

Handles any CSV/XLSX with auto-detected column mapping.
Computes eco scores, sustainability signals, and search text for each product.
"""
from __future__ import annotations

import hashlib
import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import kagglehub
import numpy as np
import pandas as pd

from app.core.config import get_settings


# Sustainability keyword groups for eco signal detection
ECO_KEYWORDS: dict[str, list[str]] = {
    "reusable": ["reusable", "reuse", "refillable", "washable", "multi use", "multi-use"],
    "organic": ["organic", "natural", "plant based", "plant-based", "bamboo", "cotton", "hemp"],
    "biodegradable": ["biodegradable", "compostable", "decomposable"],
    "recycled": ["recycled", "upcycled", "reclaimed", "post consumer", "post-consumer"],
    "plastic_free": ["plastic free", "plastic-free", "zero plastic", "no plastic", "bpa free", "bpa-free"],
    "eco_certified": ["eco", "sustainable", "green", "non toxic", "non-toxic", "vegan", "cruelty free"],
    "energy_efficient": ["energy efficient", "energy-efficient", "led", "solar", "low power", "energy saving"],
}


@dataclass
class DatasetState:
    dataframe: pd.DataFrame = field(default_factory=pd.DataFrame)
    products: list[dict[str, Any]] = field(default_factory=list)
    dataset_path: str | None = None
    files_loaded: list[str] = field(default_factory=list)
    rows_loaded: int = 0
    columns: list[str] = field(default_factory=list)


def _normalize_name(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", str(name).strip().lower()).strip("_")


def _first_matching(columns: list[str], candidates: list[str]) -> str | None:
    normalized = {_normalize_name(col): col for col in columns}
    for candidate in candidates:
        for norm, original in normalized.items():
            if candidate in norm:
                return original
    return None


def _clean_text(value: Any) -> str:
    if pd.isna(value):
        return ""
    text = re.sub(r"<[^>]+>", " ", str(value))
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def _parse_price(value: Any) -> float | None:
    if pd.isna(value):
        return None
    text = str(value)
    matches = re.findall(r"\d+(?:,\d{2,3})*(?:\.\d+)?|\d+(?:\.\d+)?", text)
    if not matches:
        return None
    try:
        return float(matches[0].replace(",", ""))
    except ValueError:
        return None


def _parse_rating(value: Any) -> float | None:
    if pd.isna(value):
        return None
    match = re.search(r"\d+(?:\.\d+)?", str(value))
    if not match:
        return None
    rating = float(match.group(0))
    if rating > 5 and rating <= 100:
        rating = rating / 20
    return float(np.clip(rating, 0, 5))


def _parse_count(value: Any) -> int:
    if pd.isna(value):
        return 0
    match = re.search(r"\d+(?:,\d+)*", str(value))
    return int(match.group(0).replace(",", "")) if match else 0


def _category_from_row(row: pd.Series, category_col: str | None, title: str, description: str) -> str:
    if category_col and not pd.isna(row.get(category_col)):
        category = _clean_text(row.get(category_col))
        if category:
            return category.split("|")[0].split(">")[0].strip()
    text = f"{title} {description}".lower()
    signals = {
        "Kitchen & Dining": ["kitchen", "dish", "bottle", "lunch", "food", "cup", "utensil", "straw"],
        "Home & Living": ["home", "clean", "laundry", "bath", "room", "storage", "furniture"],
        "Beauty & Personal Care": ["beauty", "skin", "hair", "soap", "shampoo", "makeup", "lotion"],
        "Office & Stationery": ["office", "paper", "pen", "notebook", "desk", "stationery"],
        "Travel & Outdoor": ["travel", "bag", "portable", "toiletry", "camp", "hiking", "outdoor"],
        "Fashion & Apparel": ["clothing", "shirt", "wear", "fashion", "fabric", "textile"],
        "Electronics": ["solar", "led", "charger", "battery", "energy", "power"],
        "Baby & Kids": ["baby", "child", "kid", "toy", "infant", "diaper"],
    }
    for category, keywords in signals.items():
        if any(keyword in text for keyword in keywords):
            return category
    return "Eco Products"


def _eco_score(text: str, rating: float | None, reviews: int) -> tuple[float, dict[str, Any]]:
    """Compute a heuristic eco score from product text and metadata."""
    lowered = text.lower()
    hits: dict[str, int] = {}
    keyword_points = 0.0
    for group, keywords in ECO_KEYWORDS.items():
        count = sum(1 for kw in keywords if kw in lowered)
        hits[group] = count
        if count:
            keyword_points += min(count, 3) * 7

    rating_points = ((rating or 0) / 5) * 22
    trust_points = min(np.log1p(reviews), 8) * 2
    score = min(100, 20 + keyword_points + rating_points + trust_points)
    matched = [group for group, count in hits.items() if count]
    return round(float(score), 2), {"matches": matched, **hits}


def _stable_id(row: pd.Series, index: int, title: str) -> str:
    raw_id = row.get("id") or row.get("asin") or row.get("product_id")
    if raw_id and not pd.isna(raw_id):
        return str(raw_id)
    digest = hashlib.sha1(f"{index}-{title}".encode("utf-8")).hexdigest()[:14]
    return digest


class DatasetLoader:
    """Downloads and preprocesses a Kaggle dataset into structured product dicts."""

    def __init__(self) -> None:
        self.settings = get_settings()
        self.state = DatasetState()

    def sync(self) -> DatasetState:
        path = kagglehub.dataset_download(self.settings.kaggle_dataset)
        dataset_dir = Path(path)
        files = sorted([
            *dataset_dir.rglob("*.csv"),
            *dataset_dir.rglob("*.xlsx"),
            *dataset_dir.rglob("*.xls"),
        ])
        if not files:
            raise FileNotFoundError(f"No CSV/XLSX files found in Kaggle dataset at {dataset_dir}")

        frames: list[pd.DataFrame] = []
        loaded_files: list[str] = []
        for file in files:
            if file.suffix.lower() == ".csv":
                frame = pd.read_csv(file)
            else:
                frame = pd.read_excel(file)
            if not frame.empty:
                frame.columns = [str(c).strip() for c in frame.columns]
                frames.append(frame)
                loaded_files.append(str(file))

        if not frames:
            raise ValueError("Dataset files were found, but all were empty.")

        dataframe = pd.concat(frames, ignore_index=True, sort=False)
        dataframe = dataframe.dropna(how="all").drop_duplicates()
        products = self._preprocess(dataframe)

        self.state = DatasetState(
            dataframe=dataframe,
            products=products,
            dataset_path=str(dataset_dir),
            files_loaded=loaded_files,
            rows_loaded=len(dataframe),
            columns=[str(c) for c in dataframe.columns],
        )
        return self.state

    def load_uploaded(self, file_path: str) -> DatasetState:
        """Load a user-uploaded CSV file instead of Kaggle."""
        p = Path(file_path)
        if p.suffix.lower() == ".csv":
            dataframe = pd.read_csv(p)
        else:
            dataframe = pd.read_excel(p)
        dataframe.columns = [str(c).strip() for c in dataframe.columns]
        dataframe = dataframe.dropna(how="all").drop_duplicates()
        products = self._preprocess(dataframe)

        self.state = DatasetState(
            dataframe=dataframe,
            products=products,
            dataset_path=str(p),
            files_loaded=[str(p)],
            rows_loaded=len(dataframe),
            columns=[str(c) for c in dataframe.columns],
        )
        return self.state

    def _preprocess(self, dataframe: pd.DataFrame) -> list[dict[str, Any]]:
        columns = list(dataframe.columns)
        title_col = _first_matching(columns, ["title", "name", "product"])
        description_col = _first_matching(columns, ["description", "about", "feature", "details"])
        category_col = _first_matching(columns, ["category", "department", "type"])
        price_col = _first_matching(columns, ["price", "cost", "amount"])
        rating_col = _first_matching(columns, ["rating", "stars", "rate"])
        reviews_col = _first_matching(columns, ["review_count", "reviews", "ratings_count", "number_of_reviews"])
        image_col = _first_matching(columns, ["image", "img", "thumbnail", "picture"])
        url_col = _first_matching(columns, ["url", "link", "product_url"])

        if not title_col:
            raise ValueError(f"Could not infer a product title column from: {columns}")

        products: list[dict[str, Any]] = []
        for index, row in dataframe.head(self.settings.max_products_in_memory).iterrows():
            title = _clean_text(row.get(title_col))
            if not title:
                continue
            description = _clean_text(row.get(description_col)) if description_col else ""
            category = _category_from_row(row, category_col, title, description)
            price = _parse_price(row.get(price_col)) if price_col else None
            rating = _parse_rating(row.get(rating_col)) if rating_col else None
            reviews = _parse_count(row.get(reviews_col)) if reviews_col else 0
            search_text = f"{title}. {description}. {category}"
            eco_score, signals = _eco_score(search_text, rating, reviews)
            confidence = min(1.0, 0.35 + (0.25 if description else 0) + min(reviews, 500) / 2000 + eco_score / 500)

            raw = {str(k): None if pd.isna(v) else v for k, v in row.to_dict().items()}
            products.append({
                "id": _stable_id(row, index, title),
                "title": title,
                "description": description,
                "category": category,
                "price": price,
                "rating": rating,
                "review_count": reviews,
                "image_url": _clean_text(row.get(image_col)) if image_col else None,
                "product_url": _clean_text(row.get(url_col)) if url_col else None,
                "eco_score": eco_score,
                "confidence": round(float(confidence), 3),
                "is_eco_friendly": eco_score >= 55,
                "sustainability_signals": signals,
                "raw": raw,
                "search_text": search_text,
            })
        return products
