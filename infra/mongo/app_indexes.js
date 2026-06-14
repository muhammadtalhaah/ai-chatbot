const appDb = db.getSiblingDB("mongodb_app");

appDb.users.createIndex(
  { email: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);
appDb.users.createIndex({ status: 1 });
appDb.users.createIndex({ createdAt: -1 });

appDb.conversations.createIndex(
  { userId: 1, updatedAt: -1 },
  { partialFilterExpression: { deletedAt: null } }
);
appDb.conversations.createIndex(
  { workspaceId: 1, updatedAt: -1 },
  { partialFilterExpression: { deletedAt: null } }
);
appDb.conversations.createIndex({ status: 1 });
appDb.conversations.createIndex({ mode: 1 });

appDb.messages.createIndex({ conversationId: 1, createdAt: 1 });
appDb.messages.createIndex({ conversationId: 1, createdAt: -1 });
appDb.messages.createIndex({ userId: 1, createdAt: -1 });
appDb.messages.createIndex({ role: 1 });
appDb.messages.createIndex({ status: 1 });
appDb.messages.createIndex({ parentMessageId: 1 });

appDb.agent_runs.createIndex({ requestId: 1 }, { unique: true });
appDb.agent_events.createIndex({ requestId: 1, createdAt: 1 });
appDb.retrieval_runs.createIndex({ requestId: 1, createdAt: -1 });
appDb.retrieved_chunks.createIndex({ retrievalRunId: 1, score: -1 });
appDb.answer_citations.createIndex({ messageId: 1, createdAt: 1 });
appDb.model_usage.createIndex({ userId: 1, createdAt: -1 });
appDb.quotas.createIndex({ userId: 1, quotaType: 1 });
appDb.feedback.createIndex({ messageId: 1, createdAt: -1 });
appDb.audit_logs.createIndex({ eventType: 1, createdAt: -1 });
appDb.request_traces.createIndex({ requestId: 1 }, { unique: true });

