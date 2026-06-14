from tests.conftest import auth_headers, create_conversation


def _event_names(stream_body: str) -> list[str]:
    return [
        line.replace("event: ", "")
        for line in stream_body.splitlines()
        if line.startswith("event:")
    ]


def test_stream_emits_structured_sse_events_in_order(client):
    conversation_id = create_conversation(client, token="dev-power")
    create_response = client.post(
        f"/chat/{conversation_id}/messages",
        json={"content": "Hello workspace", "mode": "general", "model": "auto"},
        headers=auth_headers("dev-power"),
    )

    assert create_response.status_code == 200
    request_id = create_response.json()["requestId"]
    stream_response = client.get(f"/chat/stream/{request_id}", headers=auth_headers("dev-power"))

    assert stream_response.status_code == 200
    event_names = _event_names(stream_response.text)
    assert event_names[0:2] == ["agent.status", "router.decision"]
    assert "generation.token" in event_names
    assert event_names[-2:] == ["citation.ready", "usage.final"]


def test_admin_can_open_trace_after_stream(client):
    conversation_id = create_conversation(client, token="dev-admin")
    create_response = client.post(
        f"/chat/{conversation_id}/messages",
        json={"content": "Hello admin", "mode": "general", "model": "auto"},
        headers=auth_headers("dev-admin"),
    )
    request_id = create_response.json()["requestId"]
    client.get(f"/chat/stream/{request_id}", headers=auth_headers("dev-admin"))

    trace_response = client.get(f"/debug/traces/{request_id}", headers=auth_headers("dev-admin"))

    assert trace_response.status_code == 200
    payload = trace_response.json()
    assert payload["requestId"] == request_id
    assert payload["routerDecision"]["route"] == "general"
    assert payload["events"][0]["event"] == "agent.status"
