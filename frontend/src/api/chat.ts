import apiClient from "./client";
import { ENDPOINTS } from "./endpoints";
import type { Conversation, SendMessagePayload, SendMessageResponse } from "@/types";

export const chatApi = {
  createConversation: (title: string) =>
    apiClient.post<Conversation>(ENDPOINTS.CHAT_CONVERSATIONS, { title, mode: "general" }),
  listConversations: () => apiClient.get<Conversation[]>(ENDPOINTS.CHAT_CONVERSATIONS),
  sendMessage: (conversationId: string, payload: SendMessagePayload) =>
    apiClient.post<SendMessageResponse>(ENDPOINTS.CHAT_MESSAGE(conversationId), payload),
};

