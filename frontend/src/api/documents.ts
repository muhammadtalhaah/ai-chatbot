import apiClient from "./client";
import { ENDPOINTS } from "./endpoints";
import type { WorkspaceDocument } from "@/types";

export const documentsApi = {
  list: () => apiClient.get<WorkspaceDocument[]>(ENDPOINTS.DOCUMENTS),
  upload: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.post<{ document: WorkspaceDocument }>(ENDPOINTS.DOCUMENT_UPLOAD, formData);
  },
};

