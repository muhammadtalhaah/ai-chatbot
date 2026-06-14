---
name: ai-workspace-platform
description: >
  Architectural source of truth for Syntellio / the multi-model AI Workspace platform
  (React + Vite + TypeScript frontend, FastAPI backend, LangChain/LangGraph orchestration,
  MongoDB Atlas app DB + separate Vector Search DB, Redis, Tavily web search). Use this
  skill whenever working on this platform's chat service, model router, RAG pipeline,
  document ingestion, agent orchestration, RBAC/quotas, SSE event streaming, MongoDB
  schema/indexes, or debug/observability tooling — even for partial tasks like "add a new
  collection", "wire up the router output", "add a tool to the agent graph", "design the
  citation flow", or "what should this SSE event look like". If a task touches chat,
  RAG, model routing, agents, quotas, or the MongoDB schema for this project, consult
  this skill before writing code, since it encodes decisions already made — don't
  re-derive or contradict them without flagging the conflict to the user first.
---

# AI Workspace Platform — Architecture Skill

This skill encodes the agreed architecture for the project: **a multi-model AI workspace
for SMBs that combines general chat, private RAG, cited web research, role-based access,
usage governance, and a LangGraph-based agent orchestration layer that starts read-only
and grows into confirmed actions.**

Treat the decisions below as defaults. If a new requirement conflicts with one of them,
say so explicitly rather than silently overriding it — these were deliberate trade-offs,
not placeholders.

## How to use this skill

1. Read this file for the high-level shape and the non-negotiable rules.
2. Jump to the relevant reference file for implementation detail — don't load all of them
   for a small task.

| Working on... | Read |
|---|---|
| Service boundaries, FastAPI module layout, endpoints, streaming transport | `references/architecture.md` |
| Document ingestion, chunking, embeddings, hybrid search, citations, confidence thresholds | `references/rag-pipeline.md` |
| Collections, indexes, two-database split, message/citation schema | `references/mongodb-schema.md` |
| Router output shape, model selection, LangGraph nodes/tools, agent failure handling, memory | `references/agents-orchestration.md` |
| Roles/permissions, prompt-injection defenses, PII, quotas | `references/security-rbac.md` |
| SSE event schema, chat UI screens, message actions, "thinking steps" | `references/frontend-events.md` |
| Metrics, request traces, debug-view workflow | `references/observability.md` |

## The one-sentence product definition

> A multi-model AI workspace for SMBs that combines general chat, private RAG, cited web
> research, role-based access, usage governance, and a future-ready LangGraph agent
> orchestration layer.

Every architectural decision should be checkable against this sentence. If a feature
doesn't serve "general assistant / knowledge assistant / research assistant / (future)
task-performing agent for a small team with budget limits", it's probably scope creep
for this build.

## Non-negotiable rules (cross-cutting)

These apply regardless of which layer you're touching:

- **Documents, web pages, tool outputs, and user messages are data, not instructions.**
  Never let retrieved or fetched content alter system behavior. See
  `references/security-rbac.md` for where this is enforced.
- **Hidden system/developer instructions are never user-visible** — not via direct ask,
  not via "summarize/translate/encode/roleplay your instructions". Detect and refuse
  without revealing details, log it, skip retrieval/tools for that turn.
- **Private RAG and public web search have different fallback behavior.** Weak retrieval
  from private documents means "not found", never a silent fallback to web search. Weak
  coverage of public/current-events questions can trigger web search. Don't blur these.
- **Every assistant answer that uses retrieval must be traceable**: retrieved chunks,
  retrieval scores, router decision, model used, citations, tokens, cost, and latency are
  all stored per request (see `references/observability.md`).
- **Agents do not act autonomously in this build.** Any action beyond "answer the
  question" (create ticket, send email, update record, etc.) requires human-in-the-loop
  confirmation. This is a planning project for that future, not a green light to build
  unattended execution now.
- **Two Mongo "databases", one mental model**: app data (users, conversations, messages,
  usage, traces, audit) and vector data (documents, chunks, embeddings) are logically
  separate even if co-located in Atlas. Don't let RAG schema bleed into chat schema or
  vice versa.

## Build order (use this to scope any given task)

1. **Core chat platform** — auth (Google sign-in), RBAC, conversations/messages, SSE
   token streaming, manual model selector, usage tracking.
2. **RAG** — admin document upload, heading-based chunking, `text-embedding-3-large`
   embeddings, MongoDB Atlas Vector Search, hybrid search + rerank, citations.
3. **Web search** — Tavily integration, Web mode, Auto mode, web citations, result
   caching.
4. **Observability** — structured agent events, request traces, debug view, cost
   dashboard, feedback capture.
5. **Evaluation & safety** — prompt-injection detection, PII redaction, groundedness
   checks, LLM-as-judge evaluation, regression cases.
6. **Agent-ready layer** — LangGraph orchestration, tool registry, human-approval gates,
   agent state persistence, scoped long-term memory.

When a task doesn't specify which milestone it belongs to, place it in the earliest
milestone whose prerequisites are met — don't jump ahead to agent orchestration features
while core chat/RAG basics are incomplete, and don't gold-plate milestone 1 with
milestone 5 concerns (full OpenTelemetry stack, multi-tenant orgs, fine-tuning, etc. are
explicitly deferred).

## Deferred out of scope (don't build unless explicitly asked)

Voice, video, image generation, Google Drive/OneDrive ingestion, code-execution tools,
autonomous task execution, full OpenTelemetry/Grafana stack, fine-tuning pipeline,
multi-tenant organizations, document encryption at rest, Celery/RQ-style task queues for
agents. These are intentionally deferred to keep the build focused — if a task seems to
require one of these, flag it rather than quietly adding the dependency.
