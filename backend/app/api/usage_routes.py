from typing import Annotated

from fastapi import APIRouter, Depends

from app.core.security import get_current_user
from app.schemas.usage import Quota, UsageSummary
from app.schemas.users import User
from app.services.container import get_quota_service, get_rbac_service
from app.services.quota_service import QuotaService
from app.services.rbac_service import RbacService

router = APIRouter(prefix="/usage", tags=["usage"])


@router.get("/me", response_model=UsageSummary)
async def my_usage(
    current_user: Annotated[User, Depends(get_current_user)],
    quota_service: Annotated[QuotaService, Depends(get_quota_service)],
) -> UsageSummary:
    return await quota_service.summary_for_user(current_user)


@router.get("/admin", response_model=UsageSummary)
async def admin_usage(
    current_user: Annotated[User, Depends(get_current_user)],
    quota_service: Annotated[QuotaService, Depends(get_quota_service)],
    rbac_service: Annotated[RbacService, Depends(get_rbac_service)],
) -> UsageSummary:
    rbac_service.require(current_user, "view_usage_analytics")
    return await quota_service.admin_summary()


@router.get("/admin/quotas", response_model=list[Quota])
async def admin_quotas(
    current_user: Annotated[User, Depends(get_current_user)],
    quota_service: Annotated[QuotaService, Depends(get_quota_service)],
    rbac_service: Annotated[RbacService, Depends(get_rbac_service)],
) -> list[Quota]:
    rbac_service.require(current_user, "assign_token_quota")
    return await quota_service.default_quotas()

