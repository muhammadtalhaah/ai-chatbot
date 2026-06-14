# MongoDB Schema: Two Databases, Collections, Indexes

## Why two databases

- `mongodb_app` — operational/application data (users, conversations, messages,
  usage, traces, audit logs, agent runs).
- `mongodb_vector` — RAG data (documents, chunks, embeddings, vector index
  metadata), using MongoDB Atlas Vector Search.

Keeping these separate gives cleaner scaling, backups, and access boundaries —
the chat/usage data has very different read/write patterns and retention rules
than embedding data. Don't add vector fields to app-DB collections or vice versa.

```
mongodb_app
├── users
├── roles
├── permissions
├── conversations
├── messages
├── message_parts
├── conversation_summaries
├── agent_runs
├── agent_events
├── retrieval_runs
├── retrieved_chunks
├── answer_citations
├── model_usage
├── quotas
├── feedback
├── audit_logs
└── request_traces

mongodb_vector
├── documents
├── document_chunks
├── chunk_embeddings
└── vector_indexes
```

## Message / citation model

The clean shape for an assistant message is:

```
assistant message
  ├── citations shown to user
  └── retrieved chunks used to generate answer (may be superset of citations)
```

Implemented as separate collections rather than embedded arrays:

- `messages` — the message itself (role, content, status, parent message for
  retries/regenerate).
- `retrieval_runs` — one record per retrieval attempt for a message (supports the
  "rewrite and retry" path in the confidence-threshold logic).
- `retrieved_chunks` — chunk references + scores + snapshots for a retrieval run.
- `answer_citations` — the subset of retrieved chunks actually cited, with the
  display info (document name, heading path, page number, or web URL).

This lets the debug view reconstruct "what was retrieved vs. what was cited vs.
what changed across retries" without parsing nested arrays.

## Workspace field

Every workspace-scoped collection (`conversations`, `documents`, `document_chunks`,
`messages` via their conversation) should carry `workspaceId`, set to the user's
personal default workspace (effectively `workspaceId = userId` for now — see
`architecture.md` for why). Don't build a `workspaces` collection or multi-tenant
switching yet; this field is purely future-proofing.

## Soft deletes, audit, retention

- Soft deletes: use `deletedAt: null | <timestamp>` rather than hard deletes for
  `conversations`, `documents`, and similar user-owned collections. Indexes that
  should only consider "live" records use a `partialFilterExpression`.
- `audit_logs`: security-relevant events (see `security-rbac.md` for the event
  list) — append-only, not soft-deletable.
- Retention rules are a later milestone but the soft-delete + `createdAt` fields
  should be present from the start so a retention job is additive later.

## Indexes (app DB)

```js
db.users.createIndex(
  { email: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
)
db.users.createIndex({ status: 1 })
db.users.createIndex({ createdAt: -1 })

db.conversations.createIndex(
  { userId: 1, updatedAt: -1 },
  { partialFilterExpression: { deletedAt: null } }
)
db.conversations.createIndex(
  { workspaceId: 1, updatedAt: -1 },
  { partialFilterExpression: { deletedAt: null } }
)
db.conversations.createIndex({ status: 1 })
db.conversations.createIndex({ mode: 1 })

db.messages.createIndex({ conversationId: 1, createdAt: 1 })
db.messages.createIndex({ conversationId: 1, createdAt: -1 })
db.messages.createIndex({ userId: 1, createdAt: -1 })
db.messages.createIndex({ role: 1 })
db.messages.createIndex({ status: 1 })
db.messages.createIndex({ parentMessageId: 1 })
```

## Indexes (vector DB)

```js
db.documents.createIndex(
  { userId: 1, createdAt: -1 },
  { partialFilterExpression: { deletedAt: null } }
)
db.documents.createIndex(
  { workspaceId: 1, createdAt: -1 },
  { partialFilterExpression: { deletedAt: null } }
)
db.documents.createIndex({ status: 1 })
db.documents.createIndex({ sourceType: 1 })
db.documents.createIndex({ checksum: 1 })

db.document_chunks.createIndex(
  { documentId: 1, chunkIndex: 1 },
  { unique: true }
)
db.document_chunks.createIndex({ userId: 1, documentId: 1 })
db.document_chunks.createIndex({ workspaceId: 1, documentId: 1 })
db.document_chunks.createIndex({ documentStatus: 1 })
db.document_chunks.createIndex({ pageNumber: 1 })
```

Plus the Atlas Vector Search index on `document_chunks.embedding` (defined via
Atlas's vector index configuration, not a standard `createIndex` call).

## Usage record shape

```json
{
  "userId": "...",
  "conversationId": "...",
  "messageId": "...",
  "requestId": "...",
  "provider": "openai",
  "model": "gpt-4.1",
  "mode": "rag",
  "inputTokens": 1200,
  "outputTokens": 430,
  "totalTokens": 1630,
  "costUsd": 0.018,
  "latencyMs": 4200,
  "createdAt": "..."
}
```

Stored in `model_usage`, aggregated for `usage_routes` (per-user and admin views)
and for quota enforcement (`quotas`).
