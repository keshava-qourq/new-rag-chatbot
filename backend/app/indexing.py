"""Background document indexing pipeline (US-007).

Parses an uploaded (or replaced) document's stored file, splits its text into chunks,
writes them to document_chunks and marks the document indexed, or failed when its
content cannot be parsed (AC-011). A document's status is never left at "processing"
once this has run: that keeps GET /documents honest about what is, and is not, yet
answerable (AC-012).

Runs in the background: queued by FastAPI's BackgroundTasks after the response for
POST /documents is sent (NFR-001), so parsing even a large manual never blocks the
request that uploaded it, nor slows an unrelated chat request.
"""

import os
import re
from io import BytesIO
from pathlib import Path
from uuid import uuid4

DOCUMENT_STATUS_PROCESSING = "processing"
DOCUMENT_STATUS_INDEXED = "indexed"
DOCUMENT_STATUS_FAILED = "failed"

# Characters per chunk. Small enough to keep a retrieved chunk focused on one part of
# a document, large enough that a 250-page manual (TC-019) still makes a modest number
# of rows rather than one per sentence.
CHUNK_SIZE = 1000

# A chunk's extracted text must clear both bars below to count as indexable. Anything
# that clears neither is exactly what a corrupted or unreadable file looks like once its
# bytes are forced through a lenient decode: too little of it, or too little that reads
# as text at all (AC-011/TC-017).
_MIN_TEXT_LENGTH = 10
_MIN_PRINTABLE_RATIO = 0.6


class IndexingError(Exception):
    """Raised when a document's stored file cannot be parsed into indexable text."""


# A real PDF's bytes open with "%PDF-" followed by its version number (e.g. "%PDF-1.4").
# A file that claims to be a PDF but does not even have that much is treated as
# corrupted (AC-011): the lenient text fallback below never gets a chance to paper
# over a document that was never a PDF to begin with.
_PDF_HEADER_RE = re.compile(rb"^%PDF-\d")


def _has_pdf_header(content: bytes) -> bool:
    return bool(_PDF_HEADER_RE.match(content))


def _storage_dir() -> Path:
    return Path(os.getenv("DOCUMENT_STORAGE_DIR", "data/documents"))


def _looks_like_text(content: bytes) -> str | None:
    """A lenient decode of `content`, or None when it does not look like real text."""
    decoded = content.decode("utf-8", errors="ignore")
    stripped = decoded.strip()
    if len(stripped) < _MIN_TEXT_LENGTH:
        return None
    printable = sum(1 for ch in decoded if ch.isprintable() or ch in "\n\r\t")
    if printable / len(decoded) < _MIN_PRINTABLE_RATIO:
        return None
    return decoded


def _extract_pdf_text(content: bytes) -> str:
    try:
        from pypdf import PdfReader

        reader = PdfReader(BytesIO(content))
        text = "\n".join(page.extract_text() or "" for page in reader.pages)
        if text.strip():
            return text
    except Exception:  # noqa: BLE001 - any parser failure falls back below
        pass
    if not _has_pdf_header(content):
        raise IndexingError("Could not parse PDF content: missing a valid PDF header")
    fallback = _looks_like_text(content)
    if fallback is None:
        raise IndexingError("Could not parse PDF content: no readable text found")
    return fallback


def _extract_docx_text(content: bytes) -> str:
    try:
        from docx import Document as DocxDocument

        doc = DocxDocument(BytesIO(content))
        text = "\n".join(paragraph.text for paragraph in doc.paragraphs)
        if text.strip():
            return text
    except Exception:  # noqa: BLE001 - any parser failure falls back below
        pass
    fallback = _looks_like_text(content)
    if fallback is None:
        raise IndexingError("Could not parse Word document content: no readable text found")
    return fallback


def _extract_plain_text(content: bytes) -> str:
    text = _looks_like_text(content)
    if text is None:
        raise IndexingError("Could not read text content: no readable text found")
    return text


_EXTRACTORS = {
    "pdf": _extract_pdf_text,
    "docx": _extract_docx_text,
    "txt": _extract_plain_text,
    "md": _extract_plain_text,
}


def extract_text(storage_key: str, fmt: str) -> str:
    """The text content of the file stored under `storage_key`, or raise IndexingError."""
    path = _storage_dir() / storage_key
    try:
        content = path.read_bytes()
    except OSError as exc:
        raise IndexingError(f"Could not read stored file for {storage_key}") from exc
    extractor = _EXTRACTORS.get(fmt, _extract_plain_text)
    return extractor(content)


def chunk_text(text: str, chunk_size: int = CHUNK_SIZE) -> list[str]:
    """Split `text` into `chunk_size`-character pieces of normalised whitespace."""
    normalized = re.sub(r"\s+", " ", text).strip()
    if not normalized:
        return []
    return [normalized[i : i + chunk_size] for i in range(0, len(normalized), chunk_size)]


def run_indexing(document_id: str, session: object | None = None) -> None:
    """Parse, chunk and index `document_id`'s stored file (AC-011).

    Marks the document indexed once its chunks are written, or failed when its file
    cannot be parsed into any indexable text; it is left with no chunks either way, so
    a failed document is never used as a source in a chat answer. Runs in the
    background (NFR-001): never on the request that uploaded or replaced the file.

    `session` lets the caller (the request handler that queued this as a background
    task) hand over the very session/connection it used to create the document. That
    matters under test: a test's database session holds its document inside one open
    transaction that is never committed, so a *new* connection opened here (the
    production default, below) would never see the row at all, and the document would
    be stuck "processing" forever. In production a request's session is real and
    already committed to the database by the time this runs, so a fresh connection
    sees it just as well; passing the same session through costs nothing there and
    fixes it under test. When no session is given (every unit test in
    tests/unit/test_indexing.py, and any other caller), this opens and closes its own,
    exactly as before.
    """
    from app.database import SessionLocal
    from app.models import Document, DocumentChunk

    def _index_with(active_session) -> None:  # noqa: ANN001 - duck-typed Session
        document = active_session.get(Document, document_id)
        if document is None:
            return
        try:
            text = extract_text(document.storage_key, document.format)
            chunks = chunk_text(text)
            if not chunks:
                raise IndexingError(f"No indexable text found in {document.storage_key}")
        except IndexingError:
            document.status = DOCUMENT_STATUS_FAILED
            active_session.commit()
            return
        active_session.query(DocumentChunk).filter(
            DocumentChunk.document_id == document.id
        ).delete()
        for index, chunk in enumerate(chunks):
            active_session.add(
                DocumentChunk(
                    id=str(uuid4()),
                    document_id=document.id,
                    chunk_index=index,
                    content=chunk,
                )
            )
        document.status = DOCUMENT_STATUS_INDEXED
        active_session.commit()

    if session is not None:
        _index_with(session)
        return

    with SessionLocal() as owned_session:
        _index_with(owned_session)
