from __future__ import annotations

import secrets
from datetime import datetime, timedelta, timezone

import jwt
from jwt import InvalidTokenError
from pwdlib import PasswordHash

JWT_ALGORITHM = "HS256"
_password_hash = PasswordHash.recommended()
_DUMMY_HASH = _password_hash.hash(secrets.token_urlsafe(16))


def validate_password_strength(password: str) -> str | None:
    """Return a human-readable error when a password does not meet policy."""

    if len(password) < 8:
        return "Password must be at least 8 characters long."
    if len(password) > 128:
        return "Password must be 128 characters or fewer."
    if not any(char.isalpha() for char in password) or not any(
        char.isdigit() for char in password
    ):
        return "Password must include at least one letter and one number."
    return None


def hash_password(password: str) -> str:
    return _password_hash.hash(password)


def verify_password(password: str, hashed_password: str) -> bool:
    try:
        return _password_hash.verify(password, hashed_password)
    except Exception:
        return False


def verify_dummy_password(password: str) -> None:
    """Perform a hash verification even when an account does not exist."""

    verify_password(password, _DUMMY_HASH)


def create_access_token(user_id: int, secret_key: str, expires_minutes: int) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "iat": now,
        "exp": now + timedelta(minutes=expires_minutes),
    }
    return jwt.encode(payload, secret_key, algorithm=JWT_ALGORITHM)


def decode_access_token(token: str, secret_key: str) -> int | None:
    try:
        payload = jwt.decode(
            token,
            secret_key,
            algorithms=[JWT_ALGORITHM],
            options={"require": ["exp", "sub"]},
        )
    except (InvalidTokenError, ValueError, TypeError):
        return None

    subject = payload.get("sub")
    if not isinstance(subject, str) or not subject.isdigit():
        return None
    return int(subject)
