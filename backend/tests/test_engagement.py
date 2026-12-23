from __future__ import annotations

from fastapi.testclient import TestClient


def test_newsletter_subscribe_and_duplicate(client: TestClient) -> None:
    first = client.post("/api/newsletter", json={"email": "Letter@Example.com"})
    duplicate = client.post("/api/newsletter", json={"email": "letter@example.com"})

    assert first.status_code == 201
    assert first.json()["email"] == "letter@example.com"
    assert first.json()["status"] == "subscribed"
    assert duplicate.status_code == 200
    assert duplicate.json()["id"] == first.json()["id"]
    assert duplicate.json()["status"] == "already_subscribed"


def test_newsletter_links_optional_user(
    auth_headers: dict[str, str], registered_user: dict[str, object], client: TestClient
) -> None:
    response = client.post(
        "/api/newsletter",
        json={"email": "amina@example.com"},
        headers=auth_headers,
    )

    assert response.status_code == 201
    with client.app.state.db.session_factory() as session:
        from sqlalchemy import select

        from app.models import NewsletterSubscriber

        subscriber = session.scalar(
            select(NewsletterSubscriber).where(
                NewsletterSubscriber.email == "amina@example.com"
            )
        )
        assert subscriber is not None
        assert subscriber.user_id == registered_user["user"]["id"]


def test_newsletter_validation_errors_return_400(client: TestClient) -> None:
    response = client.post("/api/newsletter", json={"email": "bad-email"})

    assert response.status_code == 400
    assert isinstance(response.json()["detail"], str)


def test_inquiry_create_with_optional_user(
    auth_headers: dict[str, str], registered_user: dict[str, object], client: TestClient
) -> None:
    response = client.post(
        "/api/inquiries",
        json={
            "name": "Amina Noor",
            "email": "amina@example.com",
            "message": "I would like to ask about private appointments.",
        },
        headers=auth_headers,
    )

    assert response.status_code == 201
    body = response.json()
    assert body["user_id"] == registered_user["user"]["id"]
    assert body["status"] == "received"
    assert body["message"] == "I would like to ask about private appointments."


def test_inquiry_anonymous_and_invalid_message(client: TestClient) -> None:
    valid = client.post(
        "/api/inquiries",
        json={
            "name": "Guest Client",
            "email": "guest@example.com",
            "message": "Please share the care guide for silk.",
        },
    )
    too_short = client.post(
        "/api/inquiries",
        json={"name": "Guest Client", "email": "guest@example.com", "message": "Hi"},
    )
    invalid_token = client.post(
        "/api/inquiries",
        json={
            "name": "Guest Client",
            "email": "guest@example.com",
            "message": "Please share the care guide for silk.",
        },
        headers={"Authorization": "Bearer invalid"},
    )

    assert valid.status_code == 201
    assert valid.json()["user_id"] is None
    assert too_short.status_code == 400
    assert invalid_token.status_code == 401


def test_order_anonymous_computes_total_and_persists(client: TestClient) -> None:
    response = client.post(
        "/api/orders",
        json={
            "customer_name": "Guest Client",
            "customer_email": "guest@example.com",
            "shipping_address": "12 Garden Lane, Lahore",
            "items": [
                {"product_id": 1, "quantity": 2},
                {"product_id": 5, "quantity": 1},
            ],
        },
    )

    assert response.status_code == 201
    body = response.json()
    assert body["user_id"] is None
    assert body["status"] == "pending"
    assert body["total"] == 2 * 240 + 180
    assert len(body["items"]) == 2
    assert body["items"][0] == {
        "product_id": 1,
        "name": "Sienna Silk Scarf",
        "unit_price": 240,
        "quantity": 2,
        "line_total": 480,
    }


def test_order_authenticated_links_user_and_merges_duplicate_items(
    auth_headers: dict[str, str], registered_user: dict[str, object], client: TestClient
) -> None:
    response = client.post(
        "/api/orders",
        json={
            "customer_name": "Amina Noor",
            "customer_email": "amina@example.com",
            "shipping_address": "12 Garden Lane, Lahore",
            "items": [
                {"product_id": 3, "quantity": 1},
                {"product_id": 3, "quantity": 1},
            ],
        },
        headers=auth_headers,
    )

    assert response.status_code == 201
    body = response.json()
    assert body["user_id"] == registered_user["user"]["id"]
    assert body["total"] == 2580
    assert len(body["items"]) == 1
    assert body["items"][0]["quantity"] == 2
    assert body["items"][0]["line_total"] == 2580


def test_order_rejects_unknown_product_empty_items_and_invalid_token(
    client: TestClient,
) -> None:
    base = {
        "customer_name": "Guest Client",
        "customer_email": "guest@example.com",
        "shipping_address": "12 Garden Lane, Lahore",
    }
    unknown = client.post(
        "/api/orders",
        json={**base, "items": [{"product_id": 999, "quantity": 1}]},
    )
    empty = client.post("/api/orders", json={**base, "items": []})
    invalid_token = client.post(
        "/api/orders",
        json={**base, "items": [{"product_id": 1, "quantity": 1}]},
        headers={"Authorization": "Bearer invalid"},
    )

    assert unknown.status_code == 400
    assert "Unknown product" in unknown.json()["detail"]
    assert empty.status_code == 400
    assert invalid_token.status_code == 401
