# Frontend: SSE Event Schema, Screens, and Message Actions

## Frontend stack

React + Vite + TypeScript. Vite is sufficient — no SSR/Next.js needed for this
project.

## SSE event schema

Use **structured, typed events**, not raw text logs, so the UI can render a
"thinking steps" timeline safely (without leaking chain-of-thought) and so the
same events feed `agent_events` for observability.

```
event: agent.status
data: {"label":"Analyzing request","step":"router"}

event: router.decision
data: {"mode":"rag","model":"claude-3.5-sonnet","web":false}

event: retrieval.started
data: {"strategy":"hybrid","topK":12}

event: retrieval.completed
data: {"chunks":8,"topScore":0.82}

event: generation.token
data: {"token":"Here"}

event: citation.ready
data: {"count":4}

event: usage.final
data: {"inputTokens":1200,"outputTokens":430,"cost":0.018}
```

Guidelines:

- Every event type should map to a short, user-facing label (the "thinking steps"
  shown in the UI). Don't invent new event types without also defining their
  display label.
- `generation.token` events are the actual token stream; everything else is
  status/metadata.
- These same event types are what get persisted to `agent_events` — design them
  once, use them for both streaming and storage.

## Screens

```
/chat            Main chat interface
/conversations   Saved conversations
/documents       Upload and manage documents
/admin/users     User management and roles
/admin/quotas    Assign token quotas
/admin/usage     Cost and token analytics
/admin/debug     Trace explorer
/settings        Model preferences, memory controls
```

## Chat UI composition

The chat screen shows, simultaneously:

- model selector
- mode selector (General / RAG / Web / Auto)
- web search toggle (forces web search regardless of router outcome when on)
- file upload (per-conversation)
- streaming answer (token-by-token)
- agent activity timeline (from `agent.status` / `router.decision` /
  `retrieval.*` events)
- citations panel — shown **after** the answer completes, not interleaved with
  streaming tokens
- usage badge (tokens/cost for this message, from `usage.final`)
- message action buttons (see below)

## Message actions

```
copy
regenerate
retry with another model
thumbs up
thumbs down
view sources
view trace   (admin only)
```

`retry with another model` should create a new message with `parentMessageId`
pointing at the original (see `messages` index in `mongodb-schema.md`) rather than
mutating the original message in place — this preserves the regenerate history for
debugging and evaluation.

`view trace` (admin-only) opens the debug view described in
`observability.md`.
