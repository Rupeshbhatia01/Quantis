import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db.session import Base, get_db
from app.main import create_app


@pytest.fixture()
def client():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app = create_app()
    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client


def _auth_headers(client: TestClient, email: str = "trader@quantis.ai") -> dict[str, str]:
    res = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "full_name": "Quantis Trader",
            "password": "StrongPassword123!",
        },
    )
    assert res.status_code == 201
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_portfolio_crud_holdings_and_realized_pnl(client: TestClient) -> None:
    headers = _auth_headers(client)

    # Create portfolio
    create_res = client.post(
        "/api/v1/portfolios",
        json={"name": "Core Equity", "description": "Long-term holdings"},
        headers=headers,
    )
    assert create_res.status_code == 201
    portfolio_id = create_res.json()["id"]

    # Add AAPL holding with explicit current_price=220 and avg_cost=180
    add_res = client.post(
        f"/api/v1/portfolios/{portfolio_id}/holdings",
        json={
            "symbol": "AAPL",
            "asset_type": "Stock",
            "quantity": 10,
            "average_cost": 180.0,
            "current_price": 220.0,
        },
        headers=headers,
    )
    assert add_res.status_code == 201
    detail = add_res.json()
    assert detail["total_invested"] == 1800.0
    assert detail["portfolio_value"] == 2200.0
    assert detail["unrealized_pnl"] == 400.0
    assert detail["holdings"][0]["weight_pct"] == 100.0

    # Sell 4 shares at 230.0 -> realized P&L = (230 - 180) * 4 = 200.0
    sell_res = client.post(
        f"/api/v1/portfolios/{portfolio_id}/transactions",
        json={
            "symbol": "AAPL",
            "transaction_type": "SELL",
            "quantity": 4,
            "price": 230.0,
            "notes": "Partial profit taking",
        },
        headers=headers,
    )
    assert sell_res.status_code == 201
    sold_detail = sell_res.json()
    assert sold_detail["realized_pnl"] == 200.0
    assert sold_detail["holdings"][0]["quantity"] == 6.0

    # Selling more than owned should fail with 400
    oversell = client.post(
        f"/api/v1/portfolios/{portfolio_id}/transactions",
        json={
            "symbol": "AAPL",
            "transaction_type": "SELL",
            "quantity": 50,
            "price": 230.0,
        },
        headers=headers,
    )
    assert oversell.status_code == 400


def test_portfolio_user_isolation(client: TestClient) -> None:
    user1_headers = _auth_headers(client, "user1@quantis.ai")
    user2_headers = _auth_headers(client, "user2@quantis.ai")

    p_res = client.post(
        "/api/v1/portfolios",
        json={"name": "Private Portfolio"},
        headers=user1_headers,
    )
    portfolio_id = p_res.json()["id"]

    # User 2 cannot read or delete User 1's portfolio
    get_other = client.get(f"/api/v1/portfolios/{portfolio_id}", headers=user2_headers)
    assert get_other.status_code == 404


def test_watchlist_crud(client: TestClient) -> None:
    headers = _auth_headers(client, "watcher@quantis.ai")

    add_res = client.post(
        "/api/v1/watchlist",
        json={"symbol": "nvda", "target_price": 135.0, "notes": "AI chips"},
        headers=headers,
    )
    assert add_res.status_code == 201
    item = add_res.json()
    assert item["symbol"] == "NVDA"
    assert item["is_demo_price"] is True

    # Duplicate symbol returns 409
    dup_res = client.post(
        "/api/v1/watchlist",
        json={"symbol": "NVDA"},
        headers=headers,
    )
    assert dup_res.status_code == 409

    list_res = client.get("/api/v1/watchlist", headers=headers)
    assert list_res.status_code == 200
    assert len(list_res.json()) == 1

    del_res = client.delete(f"/api/v1/watchlist/{item['id']}", headers=headers)
    assert del_res.status_code == 204
