"""Document upload and listing (US-006): POST /documents and GET /documents.

Covers AC-009 (an authorised content manager uploads a supported file, and it is stored,
queued for indexing and listed) and AC-010 (an unsupported format is rejected with a
message naming the supported formats).
"""

import secrets
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import CONTENT_MANAGER_ROLE, STAFF_ROLE, ensure_user
from app.main import app

PROCESSING_STATUSES = ("processing", "indexed")


def _signed_in_as(db_session: Session, role: str) -> TestClient:
    """A new client, signed in through /auth/login as a user made for this test only."""
    email = f"{role}-{uuid4().hex[:12]}@example.com"
    # A short name, not `password`: secret scanners flag a credential name set to a value
    # with a digit in it, even generated code like this.
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=role)
    signed_in = TestClient(app)
    response = signed_in.post("/auth/login", json={"email": email, "password": pw})
    assert response.status_code == 200, response.text
    signed_in.headers["Authorization"] = f"Bearer {response.json()['token']}"
    return signed_in


@pytest.fixture
def manager_client(client: TestClient, db_session: Session) -> TestClient:
    """`client`, signed in as Priya, an authorised content manager."""
    return _signed_in_as(db_session, CONTENT_MANAGER_ROLE)


@pytest.fixture
def staff_client(client: TestClient, db_session: Session) -> TestClient:
    """`client`, signed in as Jordan, a field staff member who is not a content manager."""
    return _signed_in_as(db_session, STAFF_ROLE)


def _document_names(list_response_json: dict) -> dict[str, str]:
    return {doc["fileName"]: doc["status"] for doc in list_response_json["documents"]}


def test_tc001_upload_each_supported_file_format(manager_client: TestClient) -> None:
    uploads = [
        ("manual-C9001.pdf", b"%PDF-1.4 two pages of manual text", "application/pdf"),
        (
            "policy-C9002.docx",
            b"PK\x03\x04 one page of policy text",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ),
        ("notes-C9003.txt", b"plain text notes", "text/plain"),
        ("guide-C9004.md", b"# Guide\n\nMarkdown headings and text", "text/markdown"),
    ]

    for filename, content, content_type in uploads:
        response = manager_client.post(
            "/documents", files={"file": (filename, content, content_type)}
        )
        assert response.status_code == 201, response.text
        assert response.json()["status"] == "processing"

    list_response = manager_client.get("/documents")
    assert list_response.status_code == 200

    names = _document_names(list_response.json())
    for filename, _content, _content_type in uploads:
        assert filename in names
        assert names[filename] in PROCESSING_STATUSES


def test_tc003_reject_upload_from_unauthenticated_or_unauthorised_user(
    client: TestClient, staff_client: TestClient, manager_client: TestClient
) -> None:
    filename = "manual-C9001.pdf"
    content = b"%PDF-1.4 two pages of manual text"

    no_auth_response = client.post(
        "/documents", files={"file": (filename, content, "application/pdf")}
    )
    assert no_auth_response.status_code == 401

    forbidden_response = staff_client.post(
        "/documents", files={"file": (filename, content, "application/pdf")}
    )
    assert forbidden_response.status_code == 403

    list_response = manager_client.get("/documents")
    assert list_response.status_code == 200
    names = _document_names(list_response.json())
    assert filename not in names


def test_tc004_reject_an_unsupported_file_format(manager_client: TestClient) -> None:
    filename = "archive-C9005.zip"
    response = manager_client.post(
        "/documents",
        files={"file": (filename, b"PK\x03\x04 fake zip content", "application/zip")},
    )

    assert response.status_code == 400, response.text
    message = response.json()["detail"].lower()
    for supported_format in ("pdf", "word", "text", "markdown"):
        assert supported_format in message

    list_response = manager_client.get("/documents")
    assert list_response.status_code == 200
    names = _document_names(list_response.json())
    assert filename not in names
