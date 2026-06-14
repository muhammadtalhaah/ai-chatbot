import type { Citation, RouterDecision } from "@/types/chatTypes";

export interface AgentEvent {
  requestId: string;
  event: string;
  data: Record<string, unknown>;
  createdAt: string;
}

export interface RequestTrace {
  requestId: string;
  userId: string;
  conversationId: string;
  selectedModel: string;
  promptVersion: string;
  chain: string;
  routerDecision: RouterDecision;
  finalResponse: string;
  citations: Citation[];
  events: AgentEvent[];
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  latencyMs: number;
}

