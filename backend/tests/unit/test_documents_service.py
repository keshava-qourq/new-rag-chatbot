"""Unit tests for the document upload/indexing logic (US-006)."""

from pathlib import Path

import pytest

from app.services import (
    DOCUMENT_STATUS_INDEXED,
    DOCUMENT_STATUS_PROCESSING,
    document_format,
    store_document_file,
)


@pytest.mark.parametrize(
    ("file_name", "expected"),
    [
        ("manual-C9001.pdf", "pdf"),
        ("policy-C9002.docx", "docx"),
        ("notes-C9003.txt", "txt"),
        ("guide-C9004.md", "md"),
    ],
)
def test_ac009_accepted_formats_are_recognised(file_name: str, expected: str) -> None:
    assert document_format(file_name) == expected


def test_ac010_an_unsupported_format_is_rejected() -> None:
    assert document_format("archive-C9005.zip") is None


def test_ac010_a_file_with_no_extension_is_rejected() -> None:
    assert document_format("no-extension-file") is None


def test_ac009_a_stored_file_is_written_under_its_document_id(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setenv("DOCUMENT_STORAGE_DIR", str(tmp_path))
    key = store_document_file("doc-1", "manual-C9001.pdf", b"some pdf bytes")
    assert key == "doc-1/manual-C9001.pdf"
    assert (tmp_path / key).read_bytes() == b"some pdf bytes"


def test_ac009_newly_uploaded_documents_start_as_processing() -> None:
    # The route sets this status on creation, before indexing has queued or run;
    # a wrong value here would mean AC-009 ("created with a status of processing")
    # could never be true for a freshly uploaded document.
    assert DOCUMENT_STATUS_PROCESSING == "processing"
    assert DOCUMENT_STATUS_INDEXED != DOCUMENT_STATUS_PROCESSING


class _FakeSessionLocal:
    """Stands in for app.database.SessionLocal: one committed row, nothing else."""

    def __init__(self, document: object) -> None:
        self._document = document

    def __call__(self) -> "_FakeSessionLocal":
        return self

    def __enter__(self) -> "_FakeSessionLocal":
        return self

    def __exit__(self, *_exc_info: object) -> None:
        return None

    def get(self, _model: object, document_id: str) -> object | None:
        return self._document if document_id == self._document.id else None  # type: ignore[attr-defined]

    def commit(self) -> None:
        self.committed = True


class _FakeDocument:
    def __init__(self, document_id: str) -> None:
        self.id = document_id
        self.status = DOCUMENT_STATUS_PROCESSING


def test_ac009_background_indexing_marks_the_document_indexed(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """NFR-001: the background job (not the request) flips processing to indexed."""
    import app.database as database_module

    document = _FakeDocument("doc-2")
    fake_session_local = _FakeSessionLocal(document)
    monkeypatch.setattr(database_module, "SessionLocal", fake_session_local)

    from app.services import index_document

    index_document("doc-2")

    assert document.status == DOCUMENT_STATUS_INDEXED
    assert fake_session_local.committed is True


def test_ac009_indexing_an_unknown_document_does_nothing(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    import app.database as database_module

    document = _FakeDocument("doc-3")
    fake_session_local = _FakeSessionLocal(document)
    monkeypatch.setattr(database_module, "SessionLocal", fake_session_local)

    from app.services import index_document

    index_document("some-other-id")

    assert document.status == DOCUMENT_STATUS_PROCESSING
