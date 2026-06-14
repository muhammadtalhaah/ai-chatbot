import apiClient from "./client";
import { ENDPOINTS } from "./endpoints";
import type { User } from "@/types";

export interface AuthResponse {
  accessToken: string;
  tokenType: "bearer";
  user: User;
}

export const authApi = {
  google: (idToken: string) => apiClient.post<AuthResponse>(ENDPOINTS.AUTH_GOOGLE, { idToken }),
  me: () => apiClient.get<User>(ENDPOINTS.ME),
};

