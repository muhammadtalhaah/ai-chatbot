from enum import StrEnum


class Role(StrEnum):
    basic_user = "basic_user"
    power_user = "power_user"
    admin = "admin"


class ChatMode(StrEnum):
    general = "general"
    rag = "rag"
    web = "web"
    auto = "auto"


class MessageStatus(StrEnum):
    created = "created"
    streaming = "streaming"
    completed = "completed"
    failed = "failed"


class MessageRole(StrEnum):
    user = "user"
    assistant = "assistant"
    system = "system"


class CitationType(StrEnum):
    document = "document"
    web = "web"


class QuotaType(StrEnum):
    daily_tokens = "daily_tokens"
    weekly_tokens = "weekly_tokens"
    monthly_tokens = "monthly_tokens"
    daily_requests = "daily_requests"
    premium_model = "premium_model"
    web_search = "web_search"
    document_upload = "document_upload"

