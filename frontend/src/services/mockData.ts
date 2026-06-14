import type { Conversation, Quota, RequestTrace, UsageSummary, User, WorkspaceDocument } from "@/types";

export const mockConversations: Conversation[] = [
  {
    id: "conv_demo",
    userId: "user_admin",
    workspaceId: "user_admin",
    title: "RAG onboarding questions",
    mode: "rag",
    status: "active",
    updatedAt: new Date().toISOString(),
  },
  {
    id: "conv_research",
    userId: "user_admin",
    workspaceId: "user_admin",
    title: "Market research",
    mode: "web",
    status: "active",
    updatedAt: new Date().toISOString(),
  },
];

export const mockDocuments: WorkspaceDocument[] = [
  {
    id: "doc_handbook",
    userId: "user_admin",
    workspaceId: "user_admin",
    name: "Employee Handbook.pdf",
    sourceType: "upload",
    checksum: "demo",
    status: "ready",
    allowedRoleIds: ["admin", "power_user"],
    createdAt: new Date().toISOString(),
  },
];

export const mockUsers: User[] = [
  {
    id: "user_basic",
    email: "basic@example.com",
    name: "Basic User",
    role: "basic_user",
    workspaceId: "user_basic",
    status: "active",
  },
  {
    id: "user_power",
    email: "power@example.com",
    name: "Power User",
    role: "power_user",
    workspaceId: "user_power",
    status: "active",
  },
  {
    id: "user_admin",
    email: "admin@example.com",
    name: "Admin User",
    role: "admin",
    workspaceId: "user_admin",
    status: "active",
  },
];

export const mockUsage: UsageSummary = {
  requestCount: 18,
  inputTokens: 12400,
  outputTokens: 6800,
  totalTokens: 19200,
  costUsd: 1.24,
};

export const mockQuotas: Quota[] = [
  {
    id: "quota_daily_tokens",
    role: "power_user",
    quotaType: "daily_tokens",
    limit: 50000,
    used: 12400,
    resetAt: new Date().toISOString(),
  },
  {
    id: "quota_web_search",
    role: "power_user",
    quotaType: "web_search",
    limit: 50,
    used: 8,
    resetAt: new Date().toISOString(),
  },
];

export const mockTrace: RequestTrace = {
  requestId: "req_demo",
  userId: "user_admin",
  conversationId: "conv_demo",
  selectedModel: "openai:gpt-4.1",
  promptVersion: "workspace-skeleton-v1",
  chain: "hybrid_rag",
  routerDecision: {
    route: "rag",
    selectedModel: "openai:gpt-4.1",
    retrievalStrategy: "hybrid_rag",
    webSearch: false,
    reason: "User is asking about uploaded private knowledge.",
    sensitivity: "internal",
    requiresCitations: true,
    confidencePolicy: "strict",
  },
  finalResponse: "The uploaded handbook says eligible employees can use the leave policy.",
  citations: [],
  events: [
    {
      requestId: "req_demo",
      event: "agent.status",
      data: { label: "Analyzing request" },
      createdAt: new Date().toISOString(),
    },
  ],
  inputTokens: 32,
  outputTokens: 41,
  costUsd: 0,
  latencyMs: 430,
};

