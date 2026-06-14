from collections.abc import AsyncIterator
from typing import Annotated

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse

from app.core.security import get_current_user
from app.schemas.chat import (
    Conversation,
    CreateConversationRequest,
    SendMessageRequest,
    SendMessageResponse,
)
from app.schemas.users import User
from app.services.chat_service import ChatService, format_sse
from app.services.container import get_chat_service

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("/conversations", response_model=Conversation)
async def create_conversation(
    request: CreateConversationRequest,
    current_user: Annotated[User, Depends(get_current_user)],
    chat_service: Annotated[ChatService, Depends(get_chat_service)],
) -> Conversation:
    return await chat_service.create_conversation(current_user, request)


@router.get("/conversations", response_model=list[Conversation])
async def list_conversations(
    current_user: Annotated[User, Depends(get_current_user)],
    chat_service: Annotated[ChatService, Depends(get_chat_service)],
) -> list[Conversation]:
    return await chat_service.list_conversations(current_user)


@router.get("/conversations/{conversation_id}", response_model=Conversation)
async def get_conversation(
    conversation_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
    chat_service: Annotated[ChatService, Depends(get_chat_service)],
) -> Conversation:
    return await chat_service.get_conversation(current_user, conversation_id)


@router.post("/{conversation_id}/messages", response_model=SendMessageResponse)
async def send_message(
    conversation_id: str,
    request: SendMessageRequest,
    current_user: Annotated[User, Depends(get_current_user)],
    chat_service: Annotated[ChatService, Depends(get_chat_service)],
) -> SendMessageResponse:
    return await chat_service.create_message(current_user, conversation_id, request)


@router.get("/stream/{request_id}")
async def stream_message(
    request_id: str,
    chat_service: Annotated[ChatService, Depends(get_chat_service)],
) -> StreamingResponse:
    async def event_source() -> AsyncIterator[str]:
        async for event in chat_service.stream_events(request_id):
            yield format_sse(event)

    return StreamingResponse(
        event_source(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )

