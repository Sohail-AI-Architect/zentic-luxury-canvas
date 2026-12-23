from __future__ import annotations

import secrets
from functools import lru_cache
from pathlib import Path

from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent

_PLACEHOLDER_MARKERS = ("replace", "change-me", "changeme", "placeholder", "example")


class Settings(BaseSettings):
    """Application configuration loaded from environment variables or backend/.env."""

    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Zyentic API"
    app_env: str = "development"
    api_version: str = "1.0.0"
    database_url: str = f"sqlite:///{(BACKEND_DIR / 'zentic.db').as_posix()}"
    jwt_secret_key: str | None = Field(default=None, repr=False)
    access_token_expire_minutes: int = Field(default=60 * 24 * 7, ge=5, le=60 * 24 * 90)
    cors_origins: str = (
        "http://localhost:5173,http://127.0.0.1:5173,"
        "http://localhost:4173,http://127.0.0.1:4173"
    )

    @model_validator(mode="after")
    def resolve_jwt_secret(self) -> "Settings":
        env = self.app_env.strip().lower()
        secret = (self.jwt_secret_key or "").strip()

        if secret:
            lowered = secret.lower()
            if len(secret) < 32 or any(marker in lowered for marker in _PLACEHOLDER_MARKERS):
                raise ValueError(
                    "JWT_SECRET_KEY must be a strong random value of at least 32 characters. "
                    "Generate one with: python -c \"import secrets; print(secrets.token_urlsafe(48))\""
                )
            object.__setattr__(self, "jwt_secret_key", secret)
            return self

        if env == "production":
            raise ValueError(
                "JWT_SECRET_KEY is required in production and must be at least 32 characters."
            )

        if env not in {"development", "test", "local"}:
            raise ValueError(
                "JWT_SECRET_KEY is required outside local development/test mode."
            )

        # Local development/test only: generate an ephemeral, non-hardcoded secret.
        object.__setattr__(self, "jwt_secret_key", secrets.token_urlsafe(48))
        return self

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
