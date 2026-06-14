export type QuotaType =
  | "daily_tokens"
  | "weekly_tokens"
  | "monthly_tokens"
  | "daily_requests"
  | "premium_model"
  | "web_search"
  | "document_upload";

export interface UsageSummary {
  userId?: string;
  requestCount: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  costUsd: number;
}

export interface Quota {
  id: string;
  userId?: string;
  role?: string;
  quotaType: QuotaType;
  limit: number;
  used: number;
  resetAt: string;
}

