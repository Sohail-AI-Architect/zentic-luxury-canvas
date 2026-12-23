from __future__ import annotations

import secrets
from datetime import datetime, timedelta, timezone

import jwt
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select

from app.models import User

SIGNUP_PAYLOAD = {
    "full_name": "Amina Noor",
    "email": "amina@example.com",
    "password": "QuietLuxury26",
}


def test_signup_success_returns_jwt_and_safe_profile(client: TestClient) -> None:
    response = client.post("/api/auth/signup", json=SIGNUP_PAYLOAD)

    assert response.status_code == 201
    body = response.json()
    assert body["token_type"] == "bearer"
    assert isinstance(body["access_token"], str) and body["access_token"]
    assert body["user"]["full_name"] == "Amina Noor"
    assert body["user"]["email"] == "amina@example.com"
    assert body["user"]["id"] > 0
    assert body["user"]["created_at"]
    assert "hashed_password" not in body["user"]
    assert "password" not in body["user"]
    assert SIGNUP_PAYLOAD["password"] not in response.text

    with client.app.state.db.session_factory() as session:
        user = session.scalar(select(User).where(User.email == "amina@example.com"))
        assert user is not None
        assert user.hashed_password != SIGNUP_PAYLOAD["password"]
        assert user.hashed_password.startswith("$argon2")


def test_signup_duplicate_email_returns_409_case_insensitively(
    registered_user: dict[str, object], client: TestClient
) -> None:
    response = client.post(
        "/api/auth/signup",
        json={**SIGNUP_PAYLOAD, "email": "AMINA@example.com"},
    )

    assert response.status_code == 409
    assert response.json()["detail"] == "An account with this email already exists."


@pytest.mark.parametrize(
    "weak_password",
    ["short1", "allletters", "12345678"],
)
def test_signup_weak_password_returns_400(client: TestClient, weak_password: str) -> None:
    response = client.post(
        "/api/auth/signup",
        json={**SIGNUP_PAYLOAD, "password": weak_password},
    )

    assert response.status_code == 400
    assert "Password" in response.json()["detail"]


def test_signup_invalid_email_and_name_return_400(client: TestClient) -> None:
    bad_email = client.post(
        "/api/auth/signup",
        json={**SIGNUP_PAYLOAD, "email": "not-an-email"},
    )
    bad_name = client.post(
        "/api/auth/signup",
        json={**SIGNUP_PAYLOAD, "full_name": " A "},
    )

    assert bad_email.status_code == 400
    assert bad_name.status_code == 400
    assert isinstance(bad_email.json()["detail"], str)
    assert isinstance(bad_name.json()["detail"], str)


def test_signin_success_and_invalid_credentials(
    registered_user: dict[str, object], client: TestClient
) -> None:
    success = client.post(
        "/api/auth/signin",
        json={"email": "AMINA@example.com", "password": SIGNUP_PAYLOAD["password"]},
    )
    wrong_password = client.post(
        "/api/auth/signin",
        json={"email": SIGNUP_PAYLOAD["email"], "password": "WrongPass99"},
    )
    unknown_email = client.post(
        "/api/auth/signin",
        json={"email": "nobody@example.com", "password": SIGNUP_PAYLOAD["password"]},
    )

    assert success.status_code == 200
    body = success.json()
    assert body["user"]["id"] == registered_user["user"]["id"]
    assert body["user"]["email"] == "amina@example.com"
    assert body["access_token"]
    assert wrong_password.status_code == 401
    assert wrong_password.json()["detail"] == "Invalid email or password."
    assert unknown_email.status_code == 401
    assert unknown_email.json()["detail"] == "Invalid email or password."


def test_auth_me_requires_valid_bearer_token(
    registered_user: dict[str, object], auth_headers: dict[str, str], client: TestClient
) -> None:
    valid = client.get("/api/auth/me", headers=auth_headers)
    missing = client.get("/api/auth/me")
    invalid = client.get("/api/auth/me", headers={"Authorization": "Bearer not-a-token"})
    malformed = client.get("/api/auth/me", headers={"Authorization": "Basic abc"})
    wrong_signature = jwt.encode(
        {
            "sub": str(registered_user["user"]["id"]),
            "iat": datetime.now(timezone.utc),
            "exp": datetime.now(timezone.utc) + timedelta(minutes=5),
        },
        secrets.token_urlsafe(48),
        algorithm="HS256",
    )
    forged = client.get("/api/auth/me", headers={"Authorization": f"Bearer {wrong_signature}"})

    assert valid.status_code == 200
    assert valid.json()["email"] == "amina@example.com"
    assert valid.json()["full_name"] == "Amina Noor"
    assert "hashed_password" not in valid.json()
    for response in (missing, invalid, malformed, forged):
        assert response.status_code == 401
        assert response.headers["www-authenticate"] == "Bearer"


def test_auth_me_rejects_expired_token(
    registered_user: dict[str, object], client: TestClient
) -> None:
    settings = client.app.state.settings
    expired = jwt.encode(
        {
            "sub": str(registered_user["user"]["id"]),
            "iat": datetime.now(timezone.utc) - timedelta(hours=2),
            "exp": datetime.now(timezone.utc) - timedelta(hours=1),
        },
        settings.jwt_secret_key,
        algorithm="HS256",
    )
    response = client.get("/api/auth/me", headers={"Authorization": f"Bearer {expired}"})

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid or expired token."
