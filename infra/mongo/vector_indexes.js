const vectorDb = db.getSiblingDB("mongodb_vector");

vectorDb.documents.createIndex(
  { userId: 1, createdAt: -1 },
  { partialFilterExpression: { deletedAt: null } }
);
vectorDb.documents.createIndex(
  { workspaceId: 1, createdAt: -1 },
  { partialFilterExpression: { deletedAt: null } }
);
vectorDb.documents.createIndex({ status: 1 });
vectorDb.documents.createIndex({ sourceType: 1 });
vectorDb.documents.createIndex({ checksum: 1 });

vectorDb.document_chunks.createIndex({ documentId: 1, chunkIndex: 1 }, { unique: true });
vectorDb.document_chunks.createIndex({ userId: 1, documentId: 1 });
vectorDb.document_chunks.createIndex({ workspaceId: 1, documentId: 1 });
vectorDb.document_chunks.createIndex({ documentStatus: 1 });
vectorDb.document_chunks.createIndex({ pageNumber: 1 });
vectorDb.document_chunks.createIndex({ accessRoles: 1 });
vectorDb.chunk_embeddings.createIndex({ chunkId: 1 }, { unique: true });

