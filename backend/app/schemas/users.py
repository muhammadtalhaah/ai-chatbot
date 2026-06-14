from datetime import UTC, datetime

from pydantic import BaseModel, EmailStr, Field

from app.schemas.common import Role


class User(BaseModel):
    id: str
    email: EmailStr
    name: str
    role: Role = Role.basic_user
    workspaceId: str
    status: str = "active"
    createdAt: datetime = Field(default_factory=lambda: datetime.now(UTC))


class GoogleAuthRequest(BaseModel):
    idToken: str = Field(min_length=1)


class AuthResponse(BaseModel):
    accessToken: str
    tokenType: str = "bearer"
    user: User


class RolePatchRequest(BaseModel):
    role: Role

