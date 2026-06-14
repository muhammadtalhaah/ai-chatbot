import apiClient from "./client";
import { ENDPOINTS } from "./endpoints";
import type { Quota, QuotaType, UsageSummary, User } from "@/types";

export const adminApi = {
  listUsers: () => apiClient.get<User[]>(ENDPOINTS.ADMIN_USERS),
  updateUserRole: (userId: string, role: User["role"]) =>
    apiClient.patch<User>(ENDPOINTS.ADMIN_USER_ROLE(userId), { role }),
  updateUserQuota: (userId: string, quotaType: QuotaType, limit: number) =>
    apiClient.patch<Quota>(ENDPOINTS.ADMIN_USER_QUOTA(userId), { quotaType, limit }),
  usage: () => apiClient.get<UsageSummary>(ENDPOINTS.USAGE_ADMIN),
  quotas: () => apiClient.get<Quota[]>(ENDPOINTS.ADMIN_QUOTAS),
};

