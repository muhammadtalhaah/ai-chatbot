from app.core.errors import PermissionDeniedError
from app.schemas.common import Role
from app.schemas.users import User

ROLE_PERMISSIONS: dict[Role, set[str]] = {
    Role.basic_user: {
        "chat.general",
        "chat.web",
        "upload.chat_file",
        "view.own_conversations",
    },
    Role.power_user: {
        "chat.general",
        "chat.web",
        "upload.chat_file",
        "view.own_conversations",
        "chat.rag",
        "use.more_expensive_models",
        "higher_quota",
    },
    Role.admin: {
        "chat.general",
        "chat.web",
        "upload.chat_file",
        "view.own_conversations",
        "chat.rag",
        "use.more_expensive_models",
        "higher_quota",
        "manage_users",
        "manage_roles",
        "upload_global_documents",
        "assign_document_permissions",
        "assign_token_quota",
        "view_usage_analytics",
        "view_debug_traces",
    },
}


class RbacService:
    def permissions_for(self, role: Role) -> set[str]:
        return ROLE_PERMISSIONS[role]

    def can(self, user: User, permission: str) -> bool:
        return permission in self.permissions_for(user.role)

    def require(self, user: User, permission: str) -> None:
        if not self.can(user, permission):
            raise PermissionDeniedError(permission)

