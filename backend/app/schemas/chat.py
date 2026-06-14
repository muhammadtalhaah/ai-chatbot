from datetime import UTC, datetime
from typing import Any
from uuid import uuid4

from pydantic import BaseModel, Field

from app.schemas.common import ChatMode, CitationType, MessageRole, MessageStatus


class CreateConversationRequest(BaseModel):
    title: str = "New conversation"
    mode: ChatMode = ChatMode.general


class Conversation(BaseModel):
    id: str = Field(default_factory=lambda: f"conv_{uuid4().hex}")
    userId: str
    workspaceId: str
    title: str
    mode: ChatMode
    status: str = "active"
    createdAt: datetime = Field(default_factory=lambda: datetime.now(UTC))
    updatedAt: datetime = Field(default_factory=lambda: datetime.now(UTC))
    deletedAt: datetime | None = None


class SendMessageRequest(BaseModel):
    content: str = Field(min_length=1)
    mode: ChatMode = ChatMode.general
    model: str = "auto"
    forceWebSearch: bool = False
    parentMessageId: str | None = None


class Message(BaseModel):
    id: str = Field(default_factory=lambda: f"msg_{uuid4().hex}")
    conversationId: str
    userId: str
    workspaceId: str
    role: MessageRole
    content: str
    status: MessageStatus = MessageStatus.created
    parentMessageId: str | None = None
    createdAt: datetime = Field(default_factory=lambda: datetime.now(UTC))


class RouterDecision(BaseModel):
    route: ChatMode
    selectedModel: str
    retrievalStrategy: str
    webSearch: bool
    reason: str
    sensitivity: str
    requiresCitations: bool
    confidencePolicy: str


class SendMessageResponse(BaseModel):
    requestId: str
    userMessageId: str
    assistantMessageId: str
    routerDecision: RouterDecision


class Citation(BaseModel):
    id: str = Field(default_factory=lambda: f"cite_{uuid4().hex}")
    type: CitationType
    title: str
    url: str | None = None
    documentId: str | None = None
    headingPath: list[str] = Field(default_factory=list)
    pageNumber: int | None = None
    snippet: str


class SseEvent(BaseModel):
    event: str
    data: dict[str, Any]

