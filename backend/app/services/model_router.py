from app.schemas.chat import RouterDecision, SendMessageRequest
from app.schemas.common import ChatMode
from app.schemas.users import User


class ModelRouterService:
    async def decide(self, request: SendMessageRequest, user: User) -> RouterDecision:
        route = request.mode
        content = request.content.lower()
        if request.forceWebSearch or route == ChatMode.web:
            route = ChatMode.web
        elif route == ChatMode.auto:
            if any(term in content for term in ["document", "policy", "handbook", "uploaded"]):
                route = ChatMode.rag
            elif any(term in content for term in ["latest", "today", "current", "news"]):
                route = ChatMode.web
            else:
                route = ChatMode.general

        selected_model = (
            request.model if request.model != "auto" else self._default_model(route, user)
        )
        return RouterDecision(
            route=route,
            selectedModel=selected_model,
            retrievalStrategy=self._strategy(route),
            webSearch=route == ChatMode.web,
            reason=self._reason(route),
            sensitivity="internal" if route == ChatMode.rag else "public",
            requiresCitations=route in {ChatMode.rag, ChatMode.web},
            confidencePolicy="strict" if route == ChatMode.rag else "standard",
        )

    def _default_model(self, route: ChatMode, user: User) -> str:
        if route == ChatMode.rag or user.role.value == "admin":
            return "openai:gpt-4.1"
        return "openai:gpt-4.1-mini"

    def _strategy(self, route: ChatMode) -> str:
        return {
            ChatMode.general: "direct_chat",
            ChatMode.rag: "hybrid_rag",
            ChatMode.web: "tavily_snippets",
            ChatMode.auto: "router",
        }[route]

    def _reason(self, route: ChatMode) -> str:
        return {
            ChatMode.general: "General assistant mode does not require retrieval.",
            ChatMode.rag: "User is asking about uploaded private knowledge.",
            ChatMode.web: "User selected or needs public web research.",
            ChatMode.auto: "Auto mode routed the request.",
        }[route]
