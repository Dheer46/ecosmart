"""EcoSmart Backend — Core configuration."""
from __future__ import annotations

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "EcoSmart API"
    kaggle_dataset: str = "sofikulislam/amazon-eco-friendly-products-dataset"
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    max_products_in_memory: int = 5000
    semantic_model: str = "sentence-transformers/all-MiniLM-L6-v2"
    enable_semantic_embeddings: bool = False

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
