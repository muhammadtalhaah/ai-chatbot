from typing import Annotated

from fastapi import APIRouter, Depends

from app.core.security import get_current_user
from app.schemas.usage import Quota, QuotaPatchRequest
from app.schemas.users import RolePatchRequest, User
from app.services.auth_service import AuthService
from app.services.container import get_auth_service, get_quota_service, get_rbac_service
from app.services.quota_service import QuotaService
from app.services.rbac_service import RbacService

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/users", response_model=list[User])
async def list_users(
    current_user: Annotated[User, Depends(get_current_user)],
    auth_service: Annotated[AuthService, Depends(get_auth_service)],
    rbac_service: Annotated[RbacService, Depends(get_rbac_service)],
) -> list[User]:
    rbac_service.require(current_user, "manage_users")
    return await auth_service.list_users()


@router.patch("/users/{user_id}/role", response_model=User)
async def update_user_role(
    user_id: str,
    request: RolePatchRequest,
    current_user: Annotated[User, Depends(get_current_user)],
    auth_service: Annotated[AuthService, Depends(get_auth_service)],
    rbac_service: Annotated[RbacService, Depends(get_rbac_service)],
) -> User:
    rbac_service.require(current_user, "manage_roles")
    return await auth_service.update_role(user_id, request)


@router.patch("/users/{user_id}/quota", response_model=Quota)
async def update_user_quota(
    user_id: str,
    request: QuotaPatchRequest,
    current_user: Annotated[User, Depends(get_current_user)],
    quota_service: Annotated[QuotaService, Depends(get_quota_service)],
    rbac_service: Annotated[RbacService, Depends(get_rbac_service)],
) -> Quota:
    rbac_service.require(current_user, "assign_token_quota")
    return await quota_service.update_user_quota(user_id, request)

