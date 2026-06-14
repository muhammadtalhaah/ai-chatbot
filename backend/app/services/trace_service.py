import re

from app.schemas.traces import AgentEvent, AuditLog, RequestTrace

EMAIL_PATTERN = re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+")


class TraceService:
    def __init__(self) -> None:
        self._traces: dict[str, RequestTrace] = {}
        self._audit_logs: list[AuditLog] = []

    def redact_pii(self, text: str) -> str:
        return EMAIL_PATTERN.sub("[redacted-email]", text)

    async def create_trace(self, trace: RequestTrace) -> None:
        self._traces[trace.requestId] = trace

    async def update_trace(self, request_id: str, **updates: object) -> None:
        trace = self._traces[request_id]
        self._traces[request_id] = trace.model_copy(update=updates)

    async def append_event(self, request_id: str, event: AgentEvent) -> None:
        trace = self._traces.get(request_id)
        if trace:
            trace.events.append(event)

    async def get_trace(self, request_id: str) -> RequestTrace:
        return self._traces[request_id]

    async def audit(self, log: AuditLog) -> None:
        self._audit_logs.append(log)

    async def audit_logs(self) -> list[AuditLog]:
        return self._audit_logs

