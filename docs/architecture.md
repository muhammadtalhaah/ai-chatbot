# AI Workspace Architecture Notes

This scaffold is a modular monolith designed for a runnable first pass.

- `backend/` contains FastAPI routes, Pydantic contracts, dependency-injected services, and in-memory stores that can be replaced by Mongo repositories.
- `frontend/` contains React + Vite + TypeScript with route guards, shared API modules, TanStack Query, Ant Design, Tailwind, and typed SSE handling.
- `infra/` contains MongoDB app/vector index scripts and the Atlas Vector Search index definition for `text-embedding-3-large` dimensions.
- `workspaceId` is present on scoped records, but no workspace collection or workspace-switching UI exists in v1.
- Private RAG never falls back silently to web search. Weak private retrieval returns a not-found answer.
- Agents are answer-only in v1. Any future action-taking tool must require human approval before execution.

The backend uses PyMongo's `AsyncMongoClient` for future Mongo persistence. The runnable skeleton keeps request state in memory so local tests do not require MongoDB, Redis, Tavily, or LLM provider keys.

