from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, Depends, File, HTTPException, UploadFile, status

from app.core.security import get_current_user
from app.schemas.documents import Document, DocumentUploadResponse
from app.schemas.users import User
from app.services.container import get_ingestion_service, get_rbac_service
from app.services.ingestion_service import IngestionService
from app.services.rbac_service import RbacService

router = APIRouter(prefix="/documents", tags=["documents"])
UploadFileField = File(...)


@router.post("/upload", response_model=DocumentUploadResponse)
async def upload_document(
    background_tasks: BackgroundTasks,
    current_user: Annotated[User, Depends(get_current_user)],
    ingestion_service: Annotated[IngestionService, Depends(get_ingestion_service)],
    rbac_service: Annotated[RbacService, Depends(get_rbac_service)],
    file: UploadFile = UploadFileField,
) -> DocumentUploadResponse:
    rbac_service.require(current_user, "upload_global_documents")
    try:
        response = await ingestion_service.upload(current_user, file)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc)) from exc
    background_tasks.add_task(lambda: None)
    return response


@router.get("", response_model=list[Document])
async def list_documents(
    current_user: Annotated[User, Depends(get_current_user)],
    ingestion_service: Annotated[IngestionService, Depends(get_ingestion_service)],
) -> list[Document]:
    return await ingestion_service.list_documents(current_user)


@router.get("/{document_id}", response_model=Document)
async def get_document(
    document_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
    ingestion_service: Annotated[IngestionService, Depends(get_ingestion_service)],
) -> Document:
    document = await ingestion_service.get_document(document_id)
    if document.workspaceId != current_user.workspaceId:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")
    return document


@router.delete("/{document_id}", response_model=Document)
async def delete_document(
    document_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
    ingestion_service: Annotated[IngestionService, Depends(get_ingestion_service)],
    rbac_service: Annotated[RbacService, Depends(get_rbac_service)],
) -> Document:
    rbac_service.require(current_user, "upload_global_documents")
    document = await ingestion_service.get_document(document_id)
    if document.workspaceId != current_user.workspaceId:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")
    return await ingestion_service.delete_document(document_id)
