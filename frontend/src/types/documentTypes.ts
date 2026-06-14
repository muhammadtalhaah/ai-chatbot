export type DocumentStatus = "processing" | "ready" | "failed" | "deleted";

export interface WorkspaceDocument {
  id: string;
  userId: string;
  workspaceId: string;
  name: string;
  sourceType: string;
  checksum: string;
  status: DocumentStatus;
  allowedRoleIds: string[];
  createdAt: string;
}

