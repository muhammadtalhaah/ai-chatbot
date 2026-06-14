import json

from tests.conftest import auth_headers, create_conversation


def _streamed_tokens(stream_body: str) -> str:
    tokens = []
    for line in stream_body.splitlines():
        if line.startswith("data: "):
            payload = json.loads(line.replace("data: ", "", 1))
            if "token" in payload:
                tokens.append(payload["token"])
    return "".join(tokens)


def test_weak_private_rag_returns_not_found_without_web_fallback(client):
    conversation_id = create_conversation(client, token="dev-power")
    create_response = client.post(
        f"/chat/{conversation_id}/messages",
        json={"content": "Find the acquisition clause in my documents", "mode": "rag"},
        headers=auth_headers("dev-power"),
    )
    request_id = create_response.json()["requestId"]

    stream_response = client.get(f"/chat/stream/{request_id}", headers=auth_headers("dev-power"))

    assert stream_response.status_code == 200
    assert "I could not find that in your documents." in _streamed_tokens(stream_response.text)
    assert '"webSearch": false' in stream_response.text
    assert "tavily_snippets" not in stream_response.text


def test_quota_exceeded_blocks_message_creation(client):
    conversation_id = create_conversation(client, token="dev-quota-blocked")

    response = client.post(
        f"/chat/{conversation_id}/messages",
        json={"content": "Try to answer", "mode": "general"},
        headers=auth_headers("dev-quota-blocked"),
    )

    assert response.status_code == 429
    assert response.json()["detail"].startswith("Quota exceeded")
