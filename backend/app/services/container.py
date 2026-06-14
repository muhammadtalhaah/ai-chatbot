from functools import lru_cache

from app.services.auth_service import AuthService
from app.services.chat_service import ChatService
from app.services.evaluation_service import EvaluationService
from app.services.ingestion_service import IngestionService
from app.services.model_router import ModelRouterService
from app.services.quota_service import QuotaService
from app.services.rag_service import RagService
from app.services.rbac_service import RbacService
from app.services.summarization_service import SummarizationService
from app.services.trace_service import TraceService
from app.services.web_search_service import WebSearchService


@lru_cache
def get_trace_service() -> TraceService:
    return TraceService()


@lru_cache
def get_auth_service() -> AuthService:
    return AuthService()


@lru_cache
def get_rbac_service() -> RbacService:
    return RbacService()


@lru_cache
def get_model_router_service() -> ModelRouterService:
    return ModelRouterService()


@lru_cache
def get_rag_service() -> RagService:
    return RagService()


@lru_cache
def get_web_search_service() -> WebSearchService:
    return WebSearchService()


@lru_cache
def get_quota_service() -> QuotaService:
    return QuotaService(get_trace_service())


@lru_cache
def get_chat_service() -> ChatService:
    return ChatService(
        router=get_model_router_service(),
        rbac=get_rbac_service(),
        quota=get_quota_service(),
        rag=get_rag_service(),
        web_search=get_web_search_service(),
        trace=get_trace_service(),
    )


@lru_cache
def get_ingestion_service() -> IngestionService:
    return IngestionService()


@lru_cache
def get_summarization_service() -> SummarizationService:
    return SummarizationService()


@lru_cache
def get_evaluation_service() -> EvaluationService:
    return EvaluationService()

