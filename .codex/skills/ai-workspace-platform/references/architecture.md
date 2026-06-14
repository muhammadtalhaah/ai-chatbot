# Architecture: Services, Modules, Endpoints, Streaming

## High-level shape

```
React + Vite + TS
        |  REST + SSE
        v
FastAPI API Gateway (Auth, RBAC, Rate Limit)
        v
Application Services
  - Chat Service
  - Model Router
  - LangGraph Orchestrator
  - RAG Service
  - Tavily Web Search Service
  - Usage / Quota Service
  - Evaluation Service
  - Trace / Audit Service
        v
Data + Infra
  - MongoDB App DB
  - MongoDB Atlas Vector Search DB
  - Redis
  - LLM Providers (OpenAI, Anthropic, Gemini, Grok, Azure OpenAI)
  - Tavily
  - Sentry / OpenTelemetry (later)
```

## Build as a modular monolith first

Don't split into microservices for this project. A single FastAPI app with clear
module boundaries is the right size, and it keeps local dev (Vite + FastAPI, two
processes) simple.

```
app/
├── main.py
├── core/
│   ├── config.py
│   ├── security.py
│   ├── logging.py
│   └── errors.py
├── api/
│   ├── auth_routes.py
│   ├── chat_routes.py
│   ├── document_routes.py
│   ├── admin_routes.py
│   ├── usage_routes.py
│   └── debug_routes.py
├── services/
│   ├── auth_service.py
│   ├── rbac_service.py
│   ├── chat_service.py
│   ├── model_router.py
│   ├── rag_service.py
│   ├── web_search_service.py
│   ├── ingestion_service.py
│   ├── summarization_service.py
│   ├── quota_service.py
│   ├── evaluation_service.py
│   └── trace_service.py
├── agents/
│   ├── graphs/
│   ├── nodes/
│   ├── tools/
│   └── state.py
├── db/
│   ├── mongo.py
│   ├── redis.py
│   └── repositories/
└── schemas/
    ├── chat.py
    ├── documents.py
    ├── users.py
    ├── traces.py
    └── usage.py
```

## Endpoints

```
POST /auth/google
GET  /me

POST /chat/conversations
GET  /chat/conversations
GET  /chat/conversations/{id}
POST /chat/{conversation_id}/messages       -> creates message + request_id
GET  /chat/stream/{request_id}              -> SSE stream for events + tokens

POST /documents/upload
GET  /documents
GET  /documents/{id}
DELETE /documents/{id}

GET  /admin/users
PATCH /admin/users/{id}/role
PATCH /admin/users/{id}/quota

GET /usage/me
GET /usage/admin

GET /debug/traces/{request_id}
```

Keep "create the message" and "stream the response" as two separate calls
(`POST .../messages` then `GET /chat/stream/{request_id}`). This makes retries,
reconnects, and trace lookups clean — the client can re-attach to a stream by
`request_id` without re-submitting the message.

## Streaming transport

- Use **SSE** for token streaming and agent-activity events now.
- FastAPI also exposes REST and WebSocket support, so the gateway can add a
  WebSocket/WebRTC path later (voice, bidirectional agent interaction) without
  restructuring the request/response model — design event payloads so they're
  transport-agnostic (plain JSON events), not SSE-specific.

## Ingestion: avoid the queue contradiction

The two stated constraints — "ingestion runs inside the main FastAPI app" and "use
Redis for queues" — are in tension if taken literally (a queue implies a consumer
process). Resolve it like this:

- **MVP**: FastAPI `BackgroundTasks` for ingestion, with Redis used for *status
  tracking* (ingestion progress, not a job queue with a separate worker).
- **Later / production**: extract ingestion into a separate worker process reading
  from a Redis-backed queue. It doesn't need to be Celery — a lightweight worker loop
  is fine — but large uploads, embedding retries, and partial failures should not be
  handled inline in the request/response cycle of the API.

When writing ingestion code now, structure it as a function that *could* be moved to
a worker (no direct dependency on the FastAPI request/response objects) so the later
extraction is a relocation, not a rewrite.

## Workspace concept (for future multi-tenancy without a rewrite)

Multi-tenant organizations are explicitly out of scope, but every document/chunk/
conversation should still carry a `workspaceId` set to "the user's personal default
workspace" (effectively `workspaceId = userId` for now). This means:

- Don't add a separate `workspaces` collection or workspace-switching UI yet.
- Do include `workspaceId` in document/chunk/conversation schemas and indexes (see
  `mongodb-schema.md`) so that adding team workspaces later is additive, not a schema
  migration across every collection.

## Memory: two kinds, don't conflate them

- **Conversation history**: the actual message log for a conversation, summarized
  when it gets long (see `conversation_summaries` in `mongodb-schema.md`).
- **Long-term user memory**: scoped, editable facts/preferences about the user,
  surfaced selectively — not "dump everything the user ever said" into every prompt.

Context assembly order for a generation call:

```
1. System prompt
2. Relevant long-term user memories/preferences
3. Conversation summary (if conversation is long)
4. Last N messages
5. Retrieved document chunks (if RAG mode)
6. Current user message
```
