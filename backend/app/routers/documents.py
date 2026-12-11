"""Document upload and listing (US-006): POST /documents, GET /documents.

A content manager uploads a PDF, Word, plain text or Markdown file; it is stored and
queued for background indexing (NFR-001) and shows up in the document list with its
indexing status.
"""

from datetime import UTC, datetime
from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import CONTENT_MANAGER_ROLE
from app.database import get_db
from app.errors import NOT_A_CONTENT_MANAGER, NOT_SIGNED_IN, UNSUPPORTED_DOCUMENT_FORMAT
from app.models import Document, User
from app.routers.auth import current_user
from app.schemas import DocumentListResponse, DocumentRead
from app.services import document_format, index_document, store_document_file

router = APIRouter(tags=["Documents"])


def _read(document: Document) -> DocumentRead:
    return DocumentRead(
        id=document.id,
        file_name=document.file_name,
        format=document.format,
        status=document.status,
        uploaded_at=document.uploaded_at.isoformat(),
    )


@router.post(
    "/documents",
    status_code=201,
    responses={
        **NOT_SIGNED_IN.response(),
        **NOT_A_CONTENT_MANAGER.response(),
        **UNSUPPORTED_DOCUMENT_FORMAT.response(),
    },
)
def upload_document(
    file: UploadFile,
    background_tasks: BackgroundTasks,
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> DocumentRead:
    """Store `file` and create a document record queued for background indexing."""
    if user.role != CONTENT_MANAGER_ROLE:
        raise HTTPException(NOT_A_CONTENT_MANAGER.status_code, NOT_A_CONTENT_MANAGER.message)
    fmt = document_format(file.filename or "")
    if fmt is None:
        raise HTTPException(
            UNSUPPORTED_DOCUMENT_FORMAT.status_code, UNSUPPORTED_DOCUMENT_FORMAT.message
        )
    document_id = str(uuid4())
    content = file.file.read()
    storage_key = store_document_file(document_id, file.filename or document_id, content)
    document = Document(
        id=document_id,
        file_name=file.filename or document_id,
        format=fmt,
        storage_key=storage_key,
        status="processing",
        uploaded_by=user.id,
        uploaded_at=datetime.now(UTC),
    )
    db.add(document)
    db.commit()
    # Queued, not run here: indexing happens after this response is sent (NFR-001).
    # `db` goes along with it, not a fresh session, so a document created inside a
    # test's still-open transaction is visible to the pass that indexes it; see
    # app/indexing.py's run_indexing for why that matters only there, not in production.
    background_tasks.add_task(index_document, document_id, db)
    return _read(document)


@router.get(
    "/documents",
    responses=NOT_SIGNED_IN.response(),
)
def list_documents(
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> DocumentListResponse:
    """List the documents the signed-in manager may see, with their indexing status."""
    documents = db.scalars(select(Document).order_by(Document.uploaded_at.desc())).all()
    return DocumentListResponse(documents=[_read(document) for document in documents])
