export const ENDPOINTS = {
  AUTH_GOOGLE: "/auth/google",
  ME: "/me",
  CHAT_CONVERSATIONS: "/chat/conversations",
  CHAT_MESSAGE: (conversationId: string) => `/chat/${conversationId}/messages`,
  CHAT_STREAM: (requestId: string) => `/chat/stream/${requestId}`,
  DOCUMENTS: "/documents",
  DOCUMENT_UPLOAD: "/documents/upload",
  ADMIN_USERS: "/admin/users",
  ADMIN_USER_ROLE: (userId: string) => `/admin/users/${userId}/role`,
  ADMIN_USER_QUOTA: (userId: string) => `/admin/users/${userId}/quota`,
  USAGE_ME: "/usage/me",
  USAGE_ADMIN: "/usage/admin",
  ADMIN_QUOTAS: "/usage/admin/quotas",
  DEBUG_TRACE: (requestId: string) => `/debug/traces/${requestId}`,
};

