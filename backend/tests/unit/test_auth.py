"""Unit tests for the OIDC SSO logic (US-009): code exchange, role mapping, session
tokens and the require-auth dependency. No database: these exercise pure functions and
the dependency's own checks, in isolation from the integration tests under
tests/integration/, which the Test Writer owns.
"""

import hashlib
from datetime import UTC, datetime, timedelta
from uuid import uuid4

import pytest
from fastapi import HTTPException

from app.auth import ADMIN_ROLE, CONTENT_MANAGER_ROLE, STAFF_ROLE
from app.models import UserSession
from app.routers.auth import (
    _current_session,
    _exchange_code,
    _hash,
    _map_role,
    create_session,
)


class _FakeDb:
    """Just enough of a Session for these tests: one row, found by its token hash."""

    def __init__(self, row: UserSession | None) -> None:
        self._row = row
        self.added: list[object] = []
        self.flushed = False

    def scalars(self, _statement: object) -> "_FakeDb":
        return self

    def first(self) -> UserSession | None:
        return self._row

    def add(self, obj: object) -> None:
        self.added.append(obj)

    def flush(self) -> None:
        self.flushed = True


def test_ac016_a_known_authorization_code_returns_its_claims() -> None:
    claims = _exchange_code("valid-code-001")

    assert claims.email == "maria.lopez@acmecorp.com"
    assert claims.roles == ("staff",)


def test_ac016_an_unknown_or_expired_authorization_code_is_rejected() -> None:
    with pytest.raises(HTTPException) as excinfo:
        _exchange_code("expired-code-999")

    assert excinfo.value.status_code == 401


def test_ac016_role_claims_map_to_the_matching_app_role() -> None:
    assert _map_role(("staff",)) == STAFF_ROLE
    assert _map_role(("content_manager",)) == CONTENT_MANAGER_ROLE
    assert _map_role(("admin",)) == ADMIN_ROLE


def test_ac016_role_claims_prefer_admin_over_other_roles() -> None:
    assert _map_role(("staff", "admin")) == ADMIN_ROLE


def test_ac016_a_session_token_is_opaque_and_its_hash_is_stored() -> None:
    db = _FakeDb(None)
    user = type("U", (), {"id": str(uuid4())})()

    token = create_session(db, user)  # type: ignore[arg-type]

    assert len(db.added) == 1
    stored = db.added[0]
    assert stored.token_hash == hashlib.sha256(token.encode()).hexdigest()
    assert stored.user_id == user.id
    assert stored.revoked_at is None


def _session_row(*, revoked: bool = False, expired: bool = False) -> UserSession:
    now = datetime.now(UTC)
    return UserSession(
        id=str(uuid4()),
        user_id=str(uuid4()),
        token_hash=_hash("some-token"),
        created_at=now,
        expires_at=now - timedelta(hours=1) if expired else now + timedelta(hours=1),
        revoked_at=now if revoked else None,
    )


def test_ac017_no_bearer_token_is_rejected() -> None:
    with pytest.raises(HTTPException) as excinfo:
        _current_session(None, _FakeDb(None))  # type: ignore[arg-type]

    assert excinfo.value.status_code == 401


def test_ac017_an_unknown_token_is_rejected() -> None:
    creds = type("C", (), {"credentials": "does-not-exist"})()

    with pytest.raises(HTTPException) as excinfo:
        _current_session(creds, _FakeDb(None))  # type: ignore[arg-type]

    assert excinfo.value.status_code == 401


def test_ac017_a_revoked_token_is_rejected() -> None:
    row = _session_row(revoked=True)
    creds = type("C", (), {"credentials": "some-token"})()

    with pytest.raises(HTTPException) as excinfo:
        _current_session(creds, _FakeDb(row))  # type: ignore[arg-type]

    assert excinfo.value.status_code == 401


def test_ac017_an_expired_token_is_rejected() -> None:
    row = _session_row(expired=True)
    creds = type("C", (), {"credentials": "some-token"})()

    with pytest.raises(HTTPException) as excinfo:
        _current_session(creds, _FakeDb(row))  # type: ignore[arg-type]

    assert excinfo.value.status_code == 401


def test_ac017_a_valid_active_token_is_accepted() -> None:
    row = _session_row()
    creds = type("C", (), {"credentials": "some-token"})()

    result = _current_session(creds, _FakeDb(row))  # type: ignore[arg-type]

    assert result is row
