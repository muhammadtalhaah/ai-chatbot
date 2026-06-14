export type Role = "basic_user" | "power_user" | "admin";
export type ChatMode = "general" | "rag" | "web" | "auto";
export type MessageRole = "user" | "assistant" | "system";
export type MessageStatus = "created" | "streaming" | "completed" | "failed";
export type CitationType = "document" | "web";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  workspaceId: string;
  status: string;
}

export interface Conversation {
  id: string;
  userId: string;
  workspaceId: string;
  title: string;
  mode: ChatMode;
  status: string;
  updatedAt: string;
}

export interface RouterDecision {
  route: ChatMode;
  selectedModel: string;
  retrievalStrategy: string;
  webSearch: boolean;
  reason: string;
  sensitivity: string;
  requiresCitations: boolean;
  confidencePolicy: string;
}

export interface Citation {
  id: string;
  type: CitationType;
  title: string;
  url?: string;
  documentId?: string;
  headingPath: string[];
  pageNumber?: number;
  snippet: string;
}

export interface UsageFinal {
  inputTokens: number;
  outputTokens: number;
  cost: number;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  status: MessageStatus;
  citations?: Citation[];
  usage?: UsageFinal;
}

export type SseEventName =
  | "agent.status"
  | "router.decision"
  | "retrieval.started"
  | "retrieval.completed"
  | "generation.token"
  | "citation.ready"
  | "usage.final"
  | "stream.reset"
  | "error";

export interface SseEvent<TData = Record<string, unknown>> {
  event: SseEventName;
  data: TData;
}

export interface SendMessagePayload {
  content: string;
  mode: ChatMode;
  model: string;
  forceWebSearch: boolean;
  parentMessageId?: string;
}

export interface SendMessageResponse {
  requestId: string;
  userMessageId: string;
  assistantMessageId: string;
  routerDecision: RouterDecision;
}
