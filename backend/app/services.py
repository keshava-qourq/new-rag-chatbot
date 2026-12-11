"""The backing services this application is configured to reach, plus the document
storage helpers for US-006 and US-007.

SERVICES/configured_services map a service to the environment variable that addresses
it, read by the health check. The document helpers below store an uploaded file and
queue it for indexing without blocking the request (NFR-001): FastAPI's BackgroundTasks
runs `index_document` (app/indexing.py's real pipeline) after the response for
POST /documents is sent, so parsing even a large manual never slows the request that
uploaded it.
"""

import os
from pathlib import Path

from app.indexing import (
    DOCUMENT_STATUS_FAILED,
    DOCUMENT_STATUS_INDEXED,
    DOCUMENT_STATUS_PROCESSING,
)
from app.indexing import run_indexing as index_document

__all__ = [
    "DOCUMENT_STATUS_FAILED",
    "DOCUMENT_STATUS_INDEXED",
    "DOCUMENT_STATUS_PROCESSING",
    "SUPPORTED_FORMATS",
    "configured_services",
    "document_format",
    "index_document",
    "store_document_file",
]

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
