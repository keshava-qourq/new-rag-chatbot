"""Unit tests for the document upload logic (US-006): format checks and storage.

The indexing pipeline that used to be stubbed here now has its own module and its own
tests: see tests/unit/test_indexing.py (US-007).
"""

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
