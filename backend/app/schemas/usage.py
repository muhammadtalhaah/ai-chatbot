from datetime import UTC, datetime

from pydantic import BaseModel, Field

from app.schemas.common import QuotaType


class Quota(BaseModel):
    id: str
    userId: str | None = None
    role: str | None = None
    quotaType: QuotaType
    limit: int
    used: int = 0
    resetAt: datetime = Field(default_factory=lambda: datetime.now(UTC))


class QuotaPatchRequest(BaseModel):
    quotaType: QuotaType
    limit: int = Field(ge=0)


class UsageRecord(BaseModel):
    userId: str
    conversationId: str
    messageId: str
    requestId: str
    provider: str
    model: str
    mode: str
    inputTokens: int
    outputTokens: int
    totalTokens: int
    costUsd: float
    latencyMs: int
    createdAt: datetime = Field(default_factory=lambda: datetime.now(UTC))


class UsageSummary(BaseModel):
    userId: str | None = None
    requestCount: int
    inputTokens: int
    outputTokens: int
    totalTokens: int
    costUsd: float

