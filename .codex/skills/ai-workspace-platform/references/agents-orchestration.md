# Router, Model Selection, and Agent Orchestration

## Response modes

The chat UI exposes modes explicitly — don't hide everything behind a single
"smart" toggle:

- **General** — no RAG unless the router decides context is needed.
- **RAG** — search private docs first; weak retrieval -> "not found", never a
  silent web fallback.
- **Web** — always uses Tavily; results cited.
- **Auto** — router decides among: general answer / RAG / web / RAG + web /
  fallback.

## Router output contract

Model selection happens **after** the router decides retrieval strategy (i.e. the
chosen mode/strategy can constrain which models are eligible, not the other way
around). The router should be model-callable with a structured output, e.g.:

```json
{
  "route": "rag",
  "selected_model": "gpt-4.1",
  "retrieval_strategy": "hybrid_rag",
  "web_search": false,
  "reason": "User is asking about uploaded knowledge base content.",
  "sensitivity": "internal",
  "requires_citations": true,
  "confidence_policy": "strict"
}
```

The frontend shows a simplified version of this as "thinking steps" (see
`frontend-events.md`) — never the raw reasoning, just labeled stage transitions
("Understanding request...", "Selected mode: RAG", "Searching documents...",
"Generating cited answer...").

## Model selector

Two independent concepts in the UI:

- **Provider/model**: Auto, OpenAI (GPT-4.1 / mini), Anthropic (Sonnet / Haiku),
  Gemini (Pro / Flash), Grok, Azure OpenAI (deployment name).
- **Mode**: Auto, General, RAG, Web Search, Research.

**Auto** model selection considers: task complexity, latency preference, user
quota remaining, model availability, cost ceiling, selected mode, need for
citations, need for tool calling. **Manual selection always overrides routing**
unless the chosen model genuinely cannot perform the required task (e.g. no tool
calling support when tools are required) — in that case, explain the override to
the user rather than silently swapping models.

## LangGraph orchestration

LangGraph is the orchestration layer for stateful, multi-step, agentic flows —
chosen specifically because it supports persistence, human-in-the-loop
interrupts, and short/long-term memory, which match the "agents confirm before
acting" requirement directly.

### Chains/graphs needed

- Simple chat chain
- RAG chain
- Web search chain
- Router chain
- Summarization chain
- Document ingestion chain

### Tools

- `web_search` (Tavily)
- `document_search` (RAG retrieval)
- `database_query` — internal app data; consider admin-only
- `calculator`
- `code_execution` — **keep disabled until sandboxing exists**; don't wire this up
  "for completeness" without a sandbox plan
- `api_call` — generic outbound API tool, for future action-taking agents

### Multi-agent roles (future milestone, design now / build later)

- Researcher agent
- Planner agent
- Executor agent
- Critic/evaluator agent
- Compliance agent

### Action-taking (future)

Today the system **only answers questions**. The future action surface (create
tickets, send emails, query internal APIs, update records, schedule meetings,
generate reports) is explicitly gated behind:

- **No autonomy** — every action requires human-in-the-loop confirmation before
  execution. This is a hard product rule, not a default that can be configured
  away.
- **Real-time progress visibility** — users see agent steps as they happen, not
  just a final result.

### Failure handling

When an agent step fails: **fail gracefully, preserve state, explain what
happened, and give the user a safe next action.** Concretely:

- Don't lose conversation/agent state on a tool failure — checkpoint via
  LangGraph persistence.
- Surface the failure as a structured `agent_events` entry (see
  `frontend-events.md` / `observability.md`), not a raw stack trace to the user.
- Offer a next step: retry, switch model, fall back to a simpler mode, or ask the
  user for missing info.

### Long-term memory

Long-term agent/user memory must be **scoped, controlled, and editable** — not one
unbounded "everything the user ever said" blob injected into every prompt. Think
of it as a small set of labeled facts/preferences the user (or an admin) can view
and remove, surfaced selectively based on relevance to the current request.

### Task queues for agents

Explicitly **not needed** for agent runs in this build — agent steps run within
the request lifecycle (with SSE progress events), not via a separate job queue.
This is distinct from the ingestion worker question in `architecture.md`, which is
about document processing, not agent execution.

Every chat request that goes through the router/agent layer should be represented
as an `agent_run` document with associated `agent_events` (see
`mongodb-schema.md` and `observability.md`), even for simple single-step chats —
this keeps the trace/debug story uniform across "just answered" and "ran a
multi-step agent".
