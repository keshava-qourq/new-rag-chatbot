"""Unit tests for GET /documents (US-007/AC-012): the indexing status it shows.

No database or HTTP: these call the route function directly against a fake session,
in isolation from the integration tests under tests/integration/, which the Test
Writer owns.
"""

from datetime import UTC, datetime

from app.models import Document, User
from app.routers.documents import _read, list_documents


class _FakeScalars:
    def __init__(self, rows: list[Document]) -> None:
        self._rows = rows

    def all(self) -> list[Document]:
        return self._rows


class _FakeDb:
    """Just enough of a Session for list_documents: one call, its rows back."""

    def __init__(self, rows: list[Document]) -> None:
        self._rows = rows

    def scalars(self, _statement: object) -> _FakeScalars:
        return _FakeScalars(self._rows)


def _document(doc_id: str, status: str) -> Document:
    return Document(
        id=doc_id,
        file_name=f"{doc_id}.pdf",
        format="pdf",
        storage_key=f"{doc_id}/{doc_id}.pdf",
        status=status,
        uploaded_by="user-1",
        uploaded_at=datetime.now(UTC),
    )


def _user() -> User:
    return User(id="user-1", email="manager@example.com", role="content_manager")


def test_ac012_each_documents_status_is_carried_through_to_the_list() -> None:
    documents = [
        _document("doc-processing", "processing"),
        _document("doc-indexed", "indexed"),
        _document("doc-failed", "failed"),
    ]
    db = _FakeDb(documents)

    response = list_documents(_user(), db)  # type: ignore[arg-type]

    statuses = {doc.id: doc.status for doc in response.documents}
    assert statuses == {
        "doc-processing": "processing",
        "doc-indexed": "indexed",
        "doc-failed": "failed",
    }


def test_ac012_an_empty_corpus_lists_no_documents() -> None:
    response = list_documents(_user(), _FakeDb([]))  # type: ignore[arg-type]

    assert response.documents == []


def test_ac012_read_carries_every_field_a_client_needs_to_show_status() -> None:
    document = _document("doc-9", "failed")

    read = _read(document)

    assert read.id == "doc-9"
    assert read.file_name == "doc-9.pdf"
    assert read.status == "failed"
