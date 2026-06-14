from tests.conftest import auth_headers, create_conversation


def test_google_auth_dev_token_returns_requested_role(client):
    response = client.post("/auth/google", json={"idToken": "mock-power"})

    assert response.status_code == 200
    payload = response.json()
    assert payload["accessToken"] == "dev-power"
    assert payload["user"]["role"] == "power_user"
    assert payload["user"]["workspaceId"] == payload["user"]["id"]


def test_basic_user_cannot_use_rag_mode(client):
    conversation_id = create_conversation(client, token="dev-basic")

    response = client.post(
        f"/chat/{conversation_id}/messages",
        json={"content": "Search the uploaded handbook", "mode": "rag", "model": "auto"},
        headers=auth_headers("dev-basic"),
    )

    assert response.status_code == 403
    assert "chat.rag" in response.json()["detail"]


def test_admin_routes_require_admin_permission(client):
    response = client.get("/admin/users", headers=auth_headers("dev-basic"))

    assert response.status_code == 403
    assert "manage_users" in response.json()["detail"]

