# RAG Pipeline: Ingestion, Retrieval, Confidence, Citations

## Scope of RAG

RAG answers from **uploaded documents and ingested websites only** — never from the
application's own codebase or database. If a task seems to want the assistant to
"search our database" as a RAG source, that's a different tool (a `database_query`
tool for agents, not part of the RAG retrieval path) — flag the distinction.

## Ingestion flow

```
Upload document
  -> Validate filename uniqueness (reject duplicate names; use this as the
     first-line duplicate check, with checksum as a secondary signal for
     same-content/different-name detection)
  -> Check file type
  -> Extract text
  -> Detect headings
  -> Chunk by heading (heading-based chunking, not fixed-size)
  -> Attach metadata (see chunk shape below)
  -> Embed chunks (text-embedding-3-large)
  -> Store document metadata (app DB)
  -> Store chunks + embeddings (vector DB)
  -> Mark document status = ready
```

Ingestion sources for v1: manual upload only. Google Drive / OneDrive ingestion is a
later milestone — don't build connector scaffolding for it yet unless asked.

## Chunk shape

```json
{
  "documentId": "...",
  "documentName": "HR Policy",
  "workspaceId": "...",
  "chunkIndex": 12,
  "headingPath": ["Benefits", "Leave Policy", "Sick Leave"],
  "pageNumber": 4,
  "text": "...",
  "embedding": [],
  "accessRoles": ["admin", "hr"],
  "sourceType": "upload",
  "checksum": "...",
  "createdBy": "...",
  "createdAt": "..."
}
```

`accessRoles` (or an equivalent allow-list) must be present on every chunk so
retrieval can be permission-filtered — see "Permission filtering" below.

## Query-time flow

```
User question
  -> Permission filter (only chunks the requesting user can see)
  -> Query rewrite (if needed)
  -> Hybrid retrieval (vector + keyword/full-text)
  -> Rerank
  -> Confidence scoring
  -> Answerability check
  -> Generate answer
  -> Build citations
  -> Store retrieval trace
```

### Permission filtering

Every retrieval query must apply an access filter (`accessRoles` / `allowedUserIds`
intersected with the requesting user's roles/id) **before** ranking, not as a
post-filter on results — a post-filter can leak the existence/relevance of
restricted documents via ranking artifacts even if the content itself isn't shown.

### Hybrid search + rerank

- Vector search (MongoDB Atlas Vector Search) combined with full-text/keyword search,
  per Atlas's hybrid search support.
- Apply a reranking step after hybrid retrieval, before confidence scoring.

## Confidence thresholds

These thresholds drive the answerability check and downstream behavior:

| Top retrieval score | Behavior |
|---|---|
| `>= 0.75` | Answer with citations. |
| `0.55 – 0.75` | Rerank / rewrite query / retrieve more, then answer cautiously **only if** the (re-)retrieved chunks support the answer. |
| `< 0.55` | Fallback — see below. Do not guess. |

**Fallback rule (critical, do not blur this):**

- Weak retrieval against **private documents** -> respond "not found in your
  documents", do **not** silently fall back to web search.
- Weak coverage for **public / current-events** questions -> web search is an
  appropriate fallback.

The router (see `agents-orchestration.md`) is responsible for knowing which case
applies based on the question's nature, not the retrieval step itself.

## Citations

- Every RAG and web-search answer that uses retrieved/fetched content must include
  citations with source links.
- Citation model: an assistant message has citations shown to the user, plus the
  retrieved chunks that informed the answer (which may be a superset of what's
  cited). Store these as separate records — see `retrieval_runs`,
  `retrieved_chunks`, `answer_citations` in `mongodb-schema.md`.
- Citations for document chunks should reference document name + heading path (and
  page number where available) — this aligns with heading-based chunking and gives
  users something navigable.

## Web search (Tavily)

- Provider: Tavily.
- Default behavior: use **search snippets only**. Only fetch/summarize full pages
  when the user explicitly asks for that.
- Web search is always available, but routing decides when it's actually invoked
  (RAG is tried first for questions that look like they're about private knowledge).
  The user can also force web search via a mode toggle — when forced, web search
  always runs regardless of RAG outcome.
- Web results must be cited the same way as document citations (source link +
  snippet).
- No domain whitelist/blacklist for v1.
