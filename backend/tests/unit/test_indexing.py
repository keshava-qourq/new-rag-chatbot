"""Unit tests for the background indexing pipeline (US-007/AC-011).

No database: these exercise the pure parsing/chunking helpers and run_indexing's own
status logic against a fake session, in isolation from the integration tests under
tests/integration/, which the Test Writer owns.
"""

from pathlib import Path

import pytest

from app.indexing import (
    DOCUMENT_STATUS_FAILED,
    DOCUMENT_STATUS_INDEXED,
    DOCUMENT_STATUS_PROCESSING,
    IndexingError,
    chunk_text,
    extract_text,
    run_indexing,
)

# Pure ASCII control bytes (minus tab/newline/CR, which count as readable whitespace):
# none of it is printable, so it reliably looks like a corrupted, unreadable file
# rather than text, unlike truly random bytes which include plenty of plain ASCII.
_UNREADABLE_BYTES = bytes(b for b in range(32) if b not in (9, 10, 13)) * 20


def _write(tmp_path: Path, monkeypatch: pytest.MonkeyPatch, key: str, content: bytes) -> None:
    monkeypatch.setenv("DOCUMENT_STORAGE_DIR", str(tmp_path))
    path = tmp_path / key
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(content)


def test_ac011_chunk_text_splits_on_chunk_size() -> None:
    text = "word " * 500  # far longer than one chunk
    chunks = chunk_text(text, chunk_size=100)

    assert all(len(chunk) <= 100 for chunk in chunks)
    assert "".join(chunks) == " ".join(text.split())


def test_ac011_chunk_text_of_blank_text_is_empty() -> None:
    assert chunk_text("   \n\t  ") == []


def test_ac011_a_readable_text_file_is_extracted(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    _write(tmp_path, monkeypatch, "doc-1/notes.txt", b"the remote work policy allows 2 days")

    text = extract_text("doc-1/notes.txt", "txt")

    assert "remote work policy" in text


def test_ac011_binary_garbage_as_text_is_rejected(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    _write(tmp_path, monkeypatch, "doc-2/garbage.txt", _UNREADABLE_BYTES)

    with pytest.raises(IndexingError):
        extract_text("doc-2/garbage.txt", "txt")


def test_ac011_a_pdf_whose_bytes_still_read_as_text_is_indexable(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    # Not a real PDF structure, but readable text, like a lightweight test fixture:
    # pypdf fails to parse it, and the fallback decode carries it over AC-011.
    _write(tmp_path, monkeypatch, "doc-3/manual.pdf", b"%PDF-1.4 two pages about the remote policy")

    text = extract_text("doc-3/manual.pdf", "pdf")

    assert "remote policy" in text


def test_ac011_a_pdf_of_pure_binary_noise_fails_to_index(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    _write(tmp_path, monkeypatch, "doc-4/broken.pdf", _UNREADABLE_BYTES)

    with pytest.raises(IndexingError):
        extract_text("doc-4/broken.pdf", "pdf")


def test_ac011_a_docx_of_pure_binary_noise_fails_to_index(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    _write(tmp_path, monkeypatch, "doc-5/broken.docx", _UNREADABLE_BYTES)

    with pytest.raises(IndexingError):
        extract_text("doc-5/broken.docx", "docx")


def test_ac011_extracting_an_unreadable_storage_key_fails_to_index(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setenv("DOCUMENT_STORAGE_DIR", str(tmp_path))

    with pytest.raises(IndexingError):
        extract_text("missing-doc/missing.txt", "txt")


class _FakeQuery:
    def __init__(self) -> None:
        self.deleted = False

    def filter(self, *_args: object) -> "_FakeQuery":
        return self

    def delete(self) -> int:
        self.deleted = True
        return 0


class _FakeSession:
    """Stands in for app.database.SessionLocal: one document, its added chunks."""

    def __init__(self, document: object | None) -> None:
        self._document = document
        self.added: list[object] = []
        self.committed = False
        self.query_calls = _FakeQuery()

    def __call__(self) -> "_FakeSession":
        return self

    def __enter__(self) -> "_FakeSession":
        return self

    def __exit__(self, *_exc_info: object) -> None:
        return None

    def get(self, _model: object, document_id: str) -> object | None:
        if self._document is not None and getattr(self._document, "id", None) == document_id:
            return self._document
        return None

    def query(self, _model: object) -> _FakeQuery:
        return self.query_calls

    def add(self, obj: object) -> None:
        self.added.append(obj)

    def commit(self) -> None:
        self.committed = True


class _FakeDocument:
    def __init__(self, document_id: str, storage_key: str, fmt: str) -> None:
        self.id = document_id
        self.storage_key = storage_key
        self.format = fmt
        self.status = DOCUMENT_STATUS_PROCESSING


def test_ac011_indexing_a_readable_document_marks_it_indexed_with_chunks(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    _write(
        tmp_path, monkeypatch, "doc-6/notes.txt", b"the remote work policy allows two days a week"
    )
    document = _FakeDocument("doc-6", "doc-6/notes.txt", "txt")
    session = _FakeSession(document)
    import app.database as database_module

    monkeypatch.setattr(database_module, "SessionLocal", session)

    run_indexing("doc-6")

    assert document.status == DOCUMENT_STATUS_INDEXED
    assert session.committed is True
    assert len(session.added) >= 1


def test_ac011_indexing_an_unparsable_document_marks_it_failed_with_no_chunks(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    _write(tmp_path, monkeypatch, "doc-7/broken.pdf", _UNREADABLE_BYTES)
    document = _FakeDocument("doc-7", "doc-7/broken.pdf", "pdf")
    session = _FakeSession(document)
    import app.database as database_module

    monkeypatch.setattr(database_module, "SessionLocal", session)

    run_indexing("doc-7")

    assert document.status == DOCUMENT_STATUS_FAILED
    assert session.committed is True
    assert session.added == []


def test_ac011_indexing_an_unknown_document_does_nothing(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    session = _FakeSession(None)
    import app.database as database_module

    monkeypatch.setattr(database_module, "SessionLocal", session)

    run_indexing("does-not-exist")

    assert session.added == []
    assert session.committed is False
