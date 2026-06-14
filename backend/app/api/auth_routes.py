from typing import Annotated

from fastapi import APIRouter, Depends

from app.core.security import get_current_user
from app.schemas.users import AuthResponse, GoogleAuthRequest, User
from app.services.auth_service import AuthService
from app.services.container import get_auth_service

router = APIRouter(tags=["auth"])


@router.post("/auth/google", response_model=AuthResponse)
async def google_auth(
    request: GoogleAuthRequest,
    auth_service: Annotated[AuthService, Depends(get_auth_service)],
) -> AuthResponse:
    return await auth_service.authenticate_google(request)


@router.get("/me", response_model=User)
async def me(current_user: Annotated[User, Depends(get_current_user)]) -> User:
    return current_user

