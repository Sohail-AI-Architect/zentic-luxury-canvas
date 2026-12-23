from __future__ import annotations

import pytest

from app.config import Settings


def test_production_requires_explicit_jwt_secret() -> None:
    with pytest.raises(ValueError, match="JWT_SECRET_KEY is required in production"):
        Settings(_env_file=None, app_env="production", jwt_secret_key=None)


def test_placeholder_jwt_secret_is_rejected() -> None:
    with pytest.raises(ValueError, match="strong random value"):
        Settings(
            _env_file=None,
            app_env="development",
            jwt_secret_key="replace-with-a-long-random-secret-at-least-32-chars",
        )


def test_local_mode_generates_ephemeral_secret_without_hardcoding() -> None:
    first = Settings(_env_file=None, app_env="test", jwt_secret_key=None)
    second = Settings(_env_file=None, app_env="test", jwt_secret_key=None)

    assert first.jwt_secret_key
    assert second.jwt_secret_key
    assert len(first.jwt_secret_key) >= 32
    assert first.jwt_secret_key != second.jwt_secret_key
    assert first.jwt_secret_key not in repr(first)
