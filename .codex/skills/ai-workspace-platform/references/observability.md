# Observability: Logging, Traces, Metrics, Debug Workflow

## Logging baseline

- Structured JSON logs only — no `print()`/ad-hoc string logs.
- Every user message creates a `request_trace`.
- MVP stack: custom structured logs + MongoDB traces + Sentry.
- Production stack (later milestone): OpenTelemetry + Prometheus + Grafana +
  Sentry + optionally LangSmith/Langfuse.

## What every request trace stores

Always store:

```
selected model
prompt version
chain
retrieved chunk IDs
retrieved chunk snapshots (for RAG)
web result metadata
final response
cost
latency
token usage
router decision
citations
```

Store **carefully** (these are the sensitive/large fields — apply PII rules and
consider retention separately):

```
full prompt
full retrieved text
full web page text
PII / confidential content
```

The distinction matters: IDs, decisions, and scores are cheap and always useful
for debugging; full text payloads are expensive and sensitive, so they get the
extra care described in `security-rbac.md`.

## Debug view

Admins should be able to open a request by `message_id` / `request_id` and see:

```
user question
conversation context used
router decision
selected chain
selected model
prompt version
retrieved chunks
retrieval scores
web results (if any)
final prompt summary
final answer
citations
token usage
cost
latency by step
errors/warnings
user feedback
```

### Debug workflow

```
1. Find message_id or request_id.
2. Open request_trace.
3. Check router decision.
4. Check model selection.
5. Check retrieved chunks.
6. Check whether chunks support the answer.
7. Check generated citations.
8. Check prompt version and context used.
9. Check latency/cost.
10. Mark issue type and create eval case.
```

### Common diagnosis patterns

- **Wrong answer** — Did retrieval find the right chunks? If no, fix
  retrieval/chunking/query rewrite. If yes, fix prompt/model/citation grounding.
- **Bad citation** — Did the citation point to the wrong chunk? Fix citation
  extraction. If the chunk genuinely doesn't support the claim, fix the grounding
  prompt/evaluator.
- **No answer** — Did retrieval return nothing? Check filters/document
  status/vector index. If retrieval worked, check the answerability threshold
  (`rag-pipeline.md`).
- **Slow answer** — Break down latency: router? embedding? retrieval? rerank?
  model? streaming? DB writes?
- **High cost** — Check token usage: too much chat history? too many chunks?
  wrong model selected (Auto routing issue)?

## Metrics

Group by: chain, model, workspace, prompt version, retrieval strategy, document
type, sensitivity level.

**Core**: `request_count`, `success_rate`, `error_rate`, `average_latency`,
`p50/p95/p99_latency`, `time_to_first_token`, `stream_duration`

**Token & cost**: `input_tokens`, `output_tokens`, `total_tokens`,
`cost_per_request`, `cost_per_user`, `cost_per_workspace`, `cost_per_chain`,
daily/monthly cost

**RAG**: `retrieval_hit_rate`, `chunks_returned`, `top_score`, `average_score`,
`rerank_score`, `no_chunks_found_rate`, `low_confidence_retrieval_rate`,
`citation_count`, `bad_citation_rate`, `answer_not_found_rate`

**Model**: `model_failure_rate`, `timeout_rate`, `rate_limit_rate`,
`fallback_model_usage`, `retry_count`, `tokens_per_second`

**Quality**: `thumbs_up_rate`, `thumbs_down_rate`, `hallucination_reports`,
`bad_citation_reports`, `unanswered_question_rate`, `human_review_score`,
`eval_pass_rate`

**Agent**: `agent_completion_rate`, `agent_failure_rate`,
`average_steps_per_run`, `tool_failure_rate`, `retry_success_rate`,
`approval_required_count`, `approval_accept_rate`, `user_cancel_rate`

**Ingestion**: `documents_uploaded`, `ingestion_success_rate`,
`ingestion_failure_rate`, `average_ingestion_time`, `chunk_count`,
`embedding_failure_rate`, `vector_index_update_latency`, `queue_depth`,
`worker_failure_rate`

## Evaluation

- Quality dimensions: accuracy, groundedness, retrieval quality, safety,
  usefulness, user outcomes.
- Approach: a mix of automated evaluations, human review, production feedback,
  retrieval analytics, safety checks, and regression tests.
- Per-message feedback (thumbs up/down) feeds the eval pipeline; a thumbs-down can
  become a candidate eval case for the regression set.
- Automatic evaluation with a second LLM ("LLM-as-judge") is part of the plan —
  this is a milestone-5 concern, don't build it before core RAG/chat is solid.
