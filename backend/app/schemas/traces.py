from datetime import UTC, datetime
from typing import Any

from pydantic import BaseModel, Field

from app.schemas.chat import Citation, RouterDecision


class AgentEvent(BaseModel):
    requestId: str
    event: str
    data: dict[str, Any]
    createdAt: datetime = Field(default_factory=lambda: datetime.now(UTC))


class AuditLog(BaseModel):
    eventType: str
    userId: str
    metadata: dict[str, Any] = Field(default_factory=dict)
    createdAt: datetime = Field(default_factory=lambda: datetime.now(UTC))


class RequestTrace(BaseModel):
    requestId: str
    userId: str
    conversationId: str
    selectedModel: str
    promptVersion: str
    chain: str
    routerDecision: RouterDecision
    retrievedChunkIds: list[str] = Field(default_factory=list)
    webResultMetadata: list[dict[str, Any]] = Field(default_factory=list)
    finalResponse: str = ""
    citations: list[Citation] = Field(default_factory=list)
    inputTokens: int = 0
    outputTokens: int = 0
    costUsd: float = 0
    latencyMs: int = 0
    events: list[AgentEvent] = Field(default_factory=list)
    errors: list[str] = Field(default_factory=list)
    createdAt: datetime = Field(default_factory=lambda: datetime.now(UTC))

