from __future__ import annotations

from collections.abc import Generator

from fastapi import Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.database import Database
from app.models import User
from app.security import decode_access_token


def get_database(request: Request) -> Database:
    return request.app.state.db


def get_db(request: Request) -> Generator[Session, None, None]:
    yield from get_database(request).session()


def _unauthorized(detail: str = "Could not validate credentials.") -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},
    )


def _resolve_user(
    request: Request,
    authorization: str | None,
    db: Session,
    *,
    required: bool,
) -> User | None:
    if not authorization:
        if required:
            raise _unauthorized("Authentication required.")
        return None

    scheme, separator, token = authorization.partition(" ")
    token = token.strip()
    if not separator or scheme.lower() != "bearer" or not token:
        raise _unauthorized("Invalid authorization header.")

    user_id = decode_access_token(token, request.app.state.settings.jwt_secret_key)
    if user_id is None:
        raise _unauthorized("Invalid or expired token.")

    user = db.get(User, user_id)
    if user is None:
        raise _unauthorized("Invalid or expired token.")
    return user


def get_current_user(
    request: Request,
    db: Session = Depends(get_db),
) -> User:
    # Read the raw header through request.headers so required and optional auth share logic.
    user = _resolve_user(
        request,
        request.headers.get("Authorization"),
        db,
        required=True,
    )
    assert user is not None
    return user


def get_optional_user(
    request: Request,
    db: Session = Depends(get_db),
) -> User | None:
    return _resolve_user(
        request,
        request.headers.get("Authorization"),
        db,
        required=False,
    )
