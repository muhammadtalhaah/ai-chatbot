import apiClient from "./client";
import { ENDPOINTS } from "./endpoints";
import type { RequestTrace } from "@/types";

export const debugApi = {
  getTrace: (requestId: string) => apiClient.get<RequestTrace>(ENDPOINTS.DEBUG_TRACE(requestId)),
};

