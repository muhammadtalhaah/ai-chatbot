import type { Role } from "@/types";

export const PERMISSIONS = {
  CHAT_GENERAL: "chat.general",
  CHAT_WEB: "chat.web",
  CHAT_RAG: "chat.rag",
  MANAGE_USERS: "manage_users",
  ASSIGN_TOKEN_QUOTA: "assign_token_quota",
  VIEW_USAGE_ANALYTICS: "view_usage_analytics",
  VIEW_DEBUG_TRACES: "view_debug_traces",
  UPLOAD_GLOBAL_DOCUMENTS: "upload_global_documents",
} as const;

const ROLE_PERMISSIONS: Record<Role, string[]> = {
  basic_user: [PERMISSIONS.CHAT_GENERAL, PERMISSIONS.CHAT_WEB],
  power_user: [PERMISSIONS.CHAT_GENERAL, PERMISSIONS.CHAT_WEB, PERMISSIONS.CHAT_RAG],
  admin: [
    PERMISSIONS.CHAT_GENERAL,
    PERMISSIONS.CHAT_WEB,
    PERMISSIONS.CHAT_RAG,
    PERMISSIONS.MANAGE_USERS,
    PERMISSIONS.ASSIGN_TOKEN_QUOTA,
    PERMISSIONS.VIEW_USAGE_ANALYTICS,
    PERMISSIONS.VIEW_DEBUG_TRACES,
    PERMISSIONS.UPLOAD_GLOBAL_DOCUMENTS,
  ],
};

export const hasPermission = (role: Role | undefined, permission: string) => {
  if (!role) return false;
  return ROLE_PERMISSIONS[role].includes(permission);
};

export const roleCapabilities = (role: Role | undefined) => ({
  canUseRag: hasPermission(role, PERMISSIONS.CHAT_RAG),
  canManageUsers: hasPermission(role, PERMISSIONS.MANAGE_USERS),
  canAssignQuota: hasPermission(role, PERMISSIONS.ASSIGN_TOKEN_QUOTA),
  canViewUsage: hasPermission(role, PERMISSIONS.VIEW_USAGE_ANALYTICS),
  canViewDebug: hasPermission(role, PERMISSIONS.VIEW_DEBUG_TRACES),
  canUploadDocuments: hasPermission(role, PERMISSIONS.UPLOAD_GLOBAL_DOCUMENTS),
});

