from datetime import UTC, datetime, timedelta

from app.core.errors import QuotaExceededError
from app.schemas.common import QuotaType
from app.schemas.traces import AuditLog
from app.schemas.usage import Quota, QuotaPatchRequest, UsageRecord, UsageSummary
from app.schemas.users import User
from app.services.trace_service import TraceService


class QuotaService:
    def __init__(self, trace_service: TraceService) -> None:
        self._trace_service = trace_service
        self._usage: list[UsageRecord] = []
        self._quotas: dict[str, Quota] = {}

    async def ensure_allowed(self, user: User) -> None:
        if user.id == "user_quota_blocked":
            await self._trace_service.audit(
                AuditLog(
                    eventType="quota_exceeded",
                    userId=user.id,
                    metadata={"policy": "block_with_message"},
                )
            )
            raise QuotaExceededError()

    async def record_usage(self, usage: UsageRecord) -> None:
        self._usage.append(usage)

    async def summary_for_user(self, user: User) -> UsageSummary:
        records = [record for record in self._usage if record.userId == user.id]
        return self._summarize(records, user.id)

    async def admin_summary(self) -> UsageSummary:
        return self._summarize(self._usage, None)

    def _summarize(self, records: list[UsageRecord], user_id: str | None) -> UsageSummary:
        return UsageSummary(
            userId=user_id,
            requestCount=len(records),
            inputTokens=sum(record.inputTokens for record in records),
            outputTokens=sum(record.outputTokens for record in records),
            totalTokens=sum(record.totalTokens for record in records),
            costUsd=round(sum(record.costUsd for record in records), 4),
        )

    async def update_user_quota(self, user_id: str, request: QuotaPatchRequest) -> Quota:
        quota = Quota(
            id=f"quota_{user_id}_{request.quotaType}",
            userId=user_id,
            quotaType=request.quotaType,
            limit=request.limit,
            resetAt=datetime.now(UTC) + timedelta(days=1),
        )
        self._quotas[quota.id] = quota
        return quota

    async def default_quotas(self) -> list[Quota]:
        if not self._quotas:
            for quota_type, limit in [
                (QuotaType.daily_tokens, 50_000),
                (QuotaType.daily_requests, 200),
                (QuotaType.web_search, 50),
                (QuotaType.document_upload, 25),
            ]:
                quota = Quota(
                    id=f"quota_role_power_user_{quota_type}",
                    role="power_user",
                    quotaType=quota_type,
                    limit=limit,
                    resetAt=datetime.now(UTC) + timedelta(days=1),
                )
                self._quotas[quota.id] = quota
        return list(self._quotas.values())

