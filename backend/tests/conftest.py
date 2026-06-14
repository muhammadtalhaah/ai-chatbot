import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services.container import (
    get_auth_service,
    get_chat_service,
    get_ingestion_service,
    get_quota_service,
    get_trace_service,
)


@pytest.fixture(autouse=True)
def reset_singletons() -> None:
    get_trace_service.cache_clear()
    get_auth_service.cache_clear()
    get_quota_service.cache_clear()
    get_chat_service.cache_clear()
    get_ingestion_service.cache_clear()


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)


def auth_headers(token: str = "dev-admin") -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def create_conversation(client: TestClient, token: str = "dev-admin") -> str:
    response = client.post(
        "/chat/conversations",
        json={"title": "Test conversation", "mode": "general"},
        headers=auth_headers(token),
    )
    assert response.status_code == 200
    return response.json()["id"]

