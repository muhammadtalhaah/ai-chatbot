from hashlib import sha256

from fastapi import UploadFile

from app.schemas.documents import Document, DocumentStatus, DocumentUploadResponse
from app.schemas.users import User


class IngestionService:
    def __init__(self) -> None:
        self._documents: dict[str, Document] = {}

    async def upload(self, user: User, file: UploadFile) -> DocumentUploadResponse:
        existing_names = {
            doc.name for doc in self._documents.values() if doc.workspaceId == user.workspaceId
        }
        if file.filename in existing_names:
            raise ValueError("A document with this name already exists.")
        content = await file.read()
        checksum = sha256(content).hexdigest()
        document = Document(
            userId=user.id,
            workspaceId=user.workspaceId,
            name=file.filename or "upload",
            checksum=checksum,
            status=DocumentStatus.ready,
        )
        self._documents[document.id] = document
        return DocumentUploadResponse(document=document, ingestionStatus="ready")

    async def list_documents(self, user: User) -> list[Document]:
        return [
            document
            for document in self._documents.values()
            if document.workspaceId == user.workspaceId and document.deletedAt is None
        ]

    async def get_document(self, document_id: str) -> Document:
        return self._documents[document_id]

    async def delete_document(self, document_id: str) -> Document:
        document = self._documents[document_id].model_copy(
            update={"status": DocumentStatus.deleted}
        )
        self._documents[document.id] = document
        return document
