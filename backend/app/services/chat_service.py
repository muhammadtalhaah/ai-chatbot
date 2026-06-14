import json
from collections.abc import AsyncIterator
from time import perf_counter
from uuid import uuid4

from fastapi import HTTPException, status

from app.schemas.chat import (
    Conversation,
    CreateConversationRequest,
    Message,
    SendMessageRequest,
    SendMessageResponse,
    SseEvent,
)
from app.schemas.common import ChatMode, MessageRole, MessageStatus
from app.schemas.traces import AgentEvent, RequestTrace
from app.schemas.usage import UsageRecord
from app.schemas.users import User
from app.services.model_router import ModelRouterService
from app.services.quota_service import QuotaService
from app.services.rag_service import RagService, RetrievalResult
from app.services.rbac_service import RbacService
from app.services.trace_service import TraceService
from app.services.web_search_service import WebSearchResult, WebSearchService


class ChatService:
    def __init__(
        self,
        router: ModelRouterService,
        rbac: RbacService,
        quota: QuotaService,
        rag: RagService,
        web_search: WebSearchService,
        trace: TraceService,
    ) -> None:
        self._router = router
        self._rbac = rbac
        self._quota = quota
        self._rag = rag
        self._web_search = web_search
        self._trace = trace
        self._conversations: dict[str, Conversation] = {}
        self._messages: dict[str, Message] = {}
        self._requests: dict[str, dict[str, object]] = {}

    async def create_conversation(
        self, user: User, request: CreateConversationRequest
    ) -> Conversation:
        conversation = Conversation(
            userId=user.id,
            workspaceId=user.workspaceId,
            title=request.title,
            mode=request.mode,
        )
        self._conversations[conversation.id] = conversation
        return conversation

    async def list_conversations(self, user: User) -> list[Conversation]:
        return [
            conversation
            for conversation in self._conversations.values()
            if conversation.userId == user.id and conversation.deletedAt is None
        ]

    async def get_conversation(self, user: User, conversation_id: str) -> Conversation:
        conversation = self._conversations.get(conversation_id)
        if not conversation or conversation.userId != user.id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Conversation not found",
            )
        return conversation

    async def create_message(
        self, user: User, conversation_id: str, request: SendMessageRequest
    ) -> SendMessageResponse:
        await self.get_conversation(user, conversation_id)
        router_decision = await self._router.decide(request, user)
        self._require_chat_permission(user, router_decision.route)
        await self._quota.ensure_allowed(user)

        request_id = f"req_{uuid4().hex}"
        safe_content = self._trace.redact_pii(request.content)
        user_message = Message(
            conversationId=conversation_id,
            userId=user.id,
            workspaceId=user.workspaceId,
            role=MessageRole.user,
            content=safe_content,
            status=MessageStatus.completed,
            parentMessageId=request.parentMessageId,
        )
        assistant_message = Message(
            conversationId=conversation_id,
            userId=user.id,
            workspaceId=user.workspaceId,
            role=MessageRole.assistant,
            content="",
            status=MessageStatus.streaming,
            parentMessageId=request.parentMessageId,
        )
        self._messages[user_message.id] = user_message
        self._messages[assistant_message.id] = assistant_message
        self._requests[request_id] = {
            "user": user,
            "request": request,
            "conversationId": conversation_id,
            "assistantMessageId": assistant_message.id,
            "routerDecision": router_decision,
            "startedAt": perf_counter(),
        }
        await self._trace.create_trace(
            RequestTrace(
                requestId=request_id,
                userId=user.id,
                conversationId=conversation_id,
                selectedModel=router_decision.selectedModel,
                promptVersion="workspace-skeleton-v1",
                chain=router_decision.retrievalStrategy,
                routerDecision=router_decision,
            )
        )
        return SendMessageResponse(
            requestId=request_id,
            userMessageId=user_message.id,
            assistantMessageId=assistant_message.id,
            routerDecision=router_decision,
        )

    def _require_chat_permission(self, user: User, route: ChatMode) -> None:
        if route == ChatMode.rag:
            self._rbac.require(user, "chat.rag")
        elif route == ChatMode.web:
            self._rbac.require(user, "chat.web")
        else:
            self._rbac.require(user, "chat.general")

    async def stream_events(self, request_id: str) -> AsyncIterator[SseEvent]:
        context = self._requests.get(request_id)
        if not context:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Request not found")

        request = context["request"]
        assert isinstance(request, SendMessageRequest)
        router_decision = context["routerDecision"]
        user = context["user"]
        assert isinstance(user, User)
        assistant_message_id = str(context["assistantMessageId"])

        yield await self._emit(
            request_id, "agent.status", {"label": "Analyzing request", "step": "router"}
        )
        yield await self._emit(request_id, "router.decision", router_decision.model_dump())

        citations = []
        retrieved_chunk_ids: list[str] = []
        web_metadata: list[dict[str, str]] = []
        final_response = ""

        if router_decision.route == ChatMode.rag:
            yield await self._emit(
                request_id, "retrieval.started", {"strategy": "hybrid", "topK": 12}
            )
            retrieval = await self._rag.retrieve(request.content, user)
            yield await self._emit(
                request_id,
                "retrieval.completed",
                {"chunks": retrieval.chunks, "topScore": retrieval.topScore},
            )
            final_response, citations, retrieved_chunk_ids = self._answer_from_rag(retrieval)
        elif router_decision.route == ChatMode.web:
            yield await self._emit(
                request_id, "retrieval.started", {"strategy": "tavily_snippets", "topK": 5}
            )
            result = await self._web_search.search(request.content)
            yield await self._emit(
                request_id,
                "retrieval.completed",
                {"chunks": len(result.citations), "topScore": 0.76},
            )
            final_response, citations, web_metadata = self._answer_from_web(result)
        else:
            final_response = (
                "This is a runnable skeleton response. Provider calls are stubbed until keys are "
                "configured."
            )

        for token in self._tokens(final_response):
            yield await self._emit(request_id, "generation.token", {"token": token})

        latency_ms = int((perf_counter() - float(context["startedAt"])) * 1000)
        usage = UsageRecord(
            userId=user.id,
            conversationId=str(context["conversationId"]),
            messageId=assistant_message_id,
            requestId=request_id,
            provider=router_decision.selectedModel.split(":", 1)[0],
            model=router_decision.selectedModel,
            mode=router_decision.route.value,
            inputTokens=max(1, len(request.content.split())),
            outputTokens=max(1, len(final_response.split())),
            totalTokens=max(2, len(request.content.split()) + len(final_response.split())),
            costUsd=0.0,
            latencyMs=latency_ms,
        )
        await self._quota.record_usage(usage)
        self._messages[assistant_message_id] = self._messages[assistant_message_id].model_copy(
            update={"content": final_response, "status": MessageStatus.completed}
        )
        await self._trace.update_trace(
            request_id,
            retrievedChunkIds=retrieved_chunk_ids,
            webResultMetadata=web_metadata,
            finalResponse=final_response,
            citations=citations,
            inputTokens=usage.inputTokens,
            outputTokens=usage.outputTokens,
            costUsd=usage.costUsd,
            latencyMs=latency_ms,
        )
        yield await self._emit(request_id, "citation.ready", {"count": len(citations)})
        yield await self._emit(
            request_id,
            "usage.final",
            {
                "inputTokens": usage.inputTokens,
                "outputTokens": usage.outputTokens,
                "cost": usage.costUsd,
            },
        )

    def _answer_from_rag(self, retrieval: RetrievalResult) -> tuple[str, list, list[str]]:
        if retrieval.topScore < 0.55:
            return retrieval.answer, [], []
        return retrieval.answer, retrieval.citations, retrieval.chunkIds

    def _answer_from_web(self, result: WebSearchResult) -> tuple[str, list, list[dict[str, str]]]:
        return result.answer, result.citations, result.metadata

    async def _emit(self, request_id: str, event: str, data: dict[str, object]) -> SseEvent:
        agent_event = AgentEvent(requestId=request_id, event=event, data=data)
        await self._trace.append_event(request_id, agent_event)
        return SseEvent(event=event, data=data)

    def _tokens(self, text: str) -> list[str]:
        words = text.split(" ")
        return [f"{word} " for word in words[:-1]] + words[-1:]


def format_sse(event: SseEvent) -> str:
    return f"event: {event.event}\ndata: {json.dumps(event.data, default=str)}\n\n"
