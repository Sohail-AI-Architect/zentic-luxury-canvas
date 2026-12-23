from __future__ import annotations

from fastapi.testclient import TestClient


def test_health(client: TestClient) -> None:
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "ok",
        "service": "zyentic-api",
        "version": "1.0.0",
    }


def test_products_catalog_is_seeded(client: TestClient) -> None:
    response = client.get("/api/products")

    assert response.status_code == 200
    products = response.json()
    assert len(products) == 10
    assert [product["id"] for product in products] == list(range(1, 11))
    assert products[0]["name"] == "Sienna Silk Scarf"
    assert products[0]["price"] == 240
    assert products[0]["image_key"] == "p1"
    assert {
        "id",
        "name",
        "slug",
        "category",
        "description",
        "price",
        "image_key",
    } == set(products[0])
    assert any(product["category"] == "M.Luxe Fabrics" for product in products)


def test_seed_is_idempotent(client: TestClient) -> None:
    with client.app.state.db.session_factory() as session:
        from app.seed import seed_products

        seed_products(session)

    response = client.get("/api/products")
    assert len(response.json()) == 10
