from datetime import UTC, datetime
from enum import StrEnum
from uuid import uuid4

from pydantic import BaseModel, Field


class DocumentStatus(StrEnum):
    processing = "processing"
    ready = "ready"
    failed = "failed"
    deleted = "deleted"


class DocumentVisibility(StrEnum):
    restricted = "restricted"
    workspace = "workspace"


class Document(BaseModel):
    id: str = Field(default_factory=lambda: f"doc_{uuid4().hex}")
    userId: str
    workspaceId: str
    name: str
    sourceType: str = "upload"
    checksum: str
    status: DocumentStatus = DocumentStatus.processing
    visibility: DocumentVisibility = DocumentVisibility.restricted
    allowedRoleIds: list[str] = Field(default_factory=lambda: ["admin", "power_user"])
    createdAt: datetime = Field(default_factory=lambda: datetime.now(UTC))
    deletedAt: datetime | None = None


class DocumentUploadResponse(BaseModel):
    document: Document
    ingestionStatus: str

