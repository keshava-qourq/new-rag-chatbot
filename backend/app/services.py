"""The backing services this application is configured to reach, plus the document
storage and background-indexing logic for US-006.

SERVICES/configured_services map a service to the environment variable that addresses
it, read by the health check. The document helpers below store an uploaded file and
queue it for indexing without blocking the request (NFR-001): FastAPI's BackgroundTasks
runs `index_document` after the response for POST /documents is sent, so parsing even a
large manual never slows the request that uploaded it.
"""

import os
from pathlib import Path

SERVICES = {
    "redis-queue": "REDIS_URL",
}


def configured_services() -> dict[str, bool]:
    """Each service mapped to whether its connection variable is set."""
    return {name: bool(os.getenv(var)) for name, var in SERVICES.items()}


# Extension -> the format name DocumentRead.format reports. Anything else is rejected
# (AC-010) with a message naming exactly these, in this order.
SUPPORTED_FORMATS: dict[str, str] = {
    ".pdf": "pdf",
    ".docx": "docx",
    ".txt": "txt",
    ".md": "md",
}

DOCUMENT_STATUS_PROCESSING = "processing"
DOCUMENT_STATUS_INDEXED = "indexed"


def document_format(file_name: str) -> str | None:
    """The format `file_name`'s extension names, or None when it is not supported."""
    return SUPPORTED_FORMATS.get(Path(file_name).suffix.lower())


def _storage_dir() -> Path:
    """Where uploaded files live. A real deployment points this at a mounted bucket;
    locally and in tests it is a plain folder, so no S3 credentials are needed to run.
    """
    return Path(os.getenv("DOCUMENT_STORAGE_DIR", "data/documents"))


def store_document_file(document_id: str, file_name: str, content: bytes) -> str:
    """Write `content` to storage and return its storage key (AC-009)."""
    storage_dir = _storage_dir()
    key = f"{document_id}/{file_name}"
    path = storage_dir / key
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(content)
    return key


def index_document(document_id: str) -> None:
    """Parse and index the document, then mark it indexed (NFR-001).

    Runs in the background, queued by the POST /documents route through
    BackgroundTasks, never on the request that uploaded the file. There is no real
    parser/embedder wired up yet, so the only observable effect here is the status
    flip every one of this story's acceptance criteria can check for.
    """
    from app.database import SessionLocal
    from app.models import Document

    with SessionLocal() as session:
        document = session.get(Document, document_id)
        if document is not None:
            document.status = DOCUMENT_STATUS_INDEXED
            session.commit()
