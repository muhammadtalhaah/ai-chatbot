from typing import Annotated

from fastapi import Depends, Header
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.schemas.users import User
from app.services.auth_service import AuthService
from app.services.container import get_auth_service

bearer_scheme = HTTPBearer(auto_error=False)


async def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
    auth_service: Annotated[AuthService, Depends(get_auth_service)],
    x_dev_role: Annotated[str | None, Header()] = None,
) -> User:
    token = credentials.credentials if credentials else None
    return await auth_service.current_user(token=token, dev_role=x_dev_role)

