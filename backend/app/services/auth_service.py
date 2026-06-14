from app.schemas.common import Role
from app.schemas.users import AuthResponse, GoogleAuthRequest, RolePatchRequest, User

TOKEN_TO_ROLE: dict[str, Role] = {
    "dev-basic": Role.basic_user,
    "dev-power": Role.power_user,
    "dev-admin": Role.admin,
    "mock-basic": Role.basic_user,
    "mock-power": Role.power_user,
    "mock-admin": Role.admin,
}


class AuthService:
    def __init__(self) -> None:
        self._users: dict[str, User] = {}
        for role in Role:
            user = self._make_user(role)
            self._users[user.id] = user
        blocked = User(
            id="user_quota_blocked",
            email="blocked@example.com",
            name="Quota Blocked",
            role=Role.power_user,
            workspaceId="user_quota_blocked",
        )
        self._users[blocked.id] = blocked

    def _make_user(self, role: Role) -> User:
        suffix = role.value.replace("_user", "")
        user_id = f"user_{suffix}"
        return User(
            id=user_id,
            email=f"{suffix}@example.com",
            name=f"{suffix.title()} User",
            role=role,
            workspaceId=user_id,
        )

    async def authenticate_google(self, request: GoogleAuthRequest) -> AuthResponse:
        role = TOKEN_TO_ROLE.get(request.idToken, Role.basic_user)
        user = self._make_user(role)
        self._users[user.id] = user
        return AuthResponse(accessToken=f"dev-{role.value.replace('_user', '')}", user=user)

    async def current_user(self, token: str | None, dev_role: str | None = None) -> User:
        if dev_role:
            role = Role(dev_role)
            return self._make_user(role)
        if token == "dev-quota-blocked":
            return self._users["user_quota_blocked"]
        role = TOKEN_TO_ROLE.get(token or "dev-admin", Role.admin)
        return self._make_user(role)

    async def list_users(self) -> list[User]:
        return sorted(self._users.values(), key=lambda user: user.email)

    async def update_role(self, user_id: str, request: RolePatchRequest) -> User:
        user = self._users.get(user_id) or self._make_user(request.role)
        updated = user.model_copy(update={"role": request.role})
        self._users[updated.id] = updated
        return updated

