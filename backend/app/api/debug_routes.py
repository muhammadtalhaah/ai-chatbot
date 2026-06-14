from typing import Annotated

from fastapi import APIRouter, Depends

from app.core.security import get_current_user
from app.schemas.traces import RequestTrace
from app.schemas.users import User
from app.services.container import get_rbac_service, get_trace_service
from app.services.rbac_service import RbacService
from app.services.trace_service import TraceService

router = APIRouter(prefix="/debug", tags=["debug"])


@router.get("/traces/{request_id}", response_model=RequestTrace)
async def get_trace(
    request_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
    trace_service: Annotated[TraceService, Depends(get_trace_service)],
    rbac_service: Annotated[RbacService, Depends(get_rbac_service)],
) -> RequestTrace:
    rbac_service.require(current_user, "view_debug_traces")
    return await trace_service.get_trace(request_id)

