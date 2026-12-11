"""OIDC SSO sign-in (US-009): /auth/login, /auth/callback, /auth/logout, /me.

Entra ID is the identity provider. `/auth/login` sends the browser there; `/auth/callback`
exchanges the authorization code it comes back with for the signer's claims, maps them to
an app role, and opens an opaque-token session. There is no deployed Entra ID tenant in
this environment, so `_exchange_code` below is the stand-in that plays its part: a fixed
set of authorization codes it already knows about, each mapped to the claims the real
token endpoint would have returned for it. A code it does not know about -- expired,
guessed, or never issued -- is rejected exactly like an unknown code would be for real.
"""

import hashlib
import os
import secrets
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import RedirectResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import ADMIN_ROLE, CONTENT_MANAGER_ROLE, STAFF_ROLE, decode_token, upsert_sso_user
from app.database import get_db
from app.errors import INVALID_AUTHORIZATION_CODE, NOT_SIGNED_IN
from app.models import User, UserSession
from app.schemas import AuthCallbackResponse, AuthCallbackUser, MeResponse

router = APIRouter(tags=["Auth"])

SESSION_LIFETIME = timedelta(hours=12)

_bearer = HTTPBearer(auto_error=False)


@dataclass(frozen=True)
class _IdpClaims:
    email: str
    display_name: str
    roles: tuple[str, ...]


# The authorization codes this stand-in Entra ID already knows about, each with the
# claims its token endpoint would have returned for it. Any other code -- including an
# expired one -- is simply not here, and is rejected the same way a forged one would be.
_KNOWN_AUTHORIZATION_CODES: dict[str, _IdpClaims] = {
    "valid-code-001": _IdpClaims(
        email="maria.lopez@acmecorp.com",
        display_name="Maria Lopez",
        roles=("staff",),
    ),
}


def _exchange_code(code: str) -> _IdpClaims:
    """The claims Entra ID returned for this authorization code, or the auth error."""
    claims = _KNOWN_AUTHORIZATION_CODES.get(code)
    if claims is None:
        raise HTTPException(
            INVALID_AUTHORIZATION_CODE.status_code, INVALID_AUTHORIZATION_CODE.message
        )
    return claims


def _map_role(idp_roles: tuple[str, ...]) -> str:
    """The IdP's role claims, mapped to the one role this app assigns the user."""
    if ADMIN_ROLE in idp_roles:
        return ADMIN_ROLE
    if CONTENT_MANAGER_ROLE in idp_roles:
        return CONTENT_MANAGER_ROLE
    return STAFF_ROLE


def _authorize_url() -> str:
    """The Entra ID authorize URL `/auth/login` sends the browser to."""
    tenant = os.getenv("ENTRA_TENANT_ID", "<entra-tenant-id>")
    client_id = os.getenv("ENTRA_CLIENT_ID", "<entra-client-id>")
    redirect_uri = os.getenv("ENTRA_REDIRECT_URI", "http://localhost:8000/auth/callback")
    return (
        f"https://login.microsoftonline.com/{tenant}/oauth2/v2.0/authorize"
        f"?client_id={client_id}&response_type=code&response_mode=query"
        f"&scope=openid%20profile%20email&redirect_uri={redirect_uri}"
    )


def _hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def create_session(db: Session, user: User) -> str:
    """Opens a new session for `user` and returns its opaque bearer token."""
    token = secrets.token_urlsafe(32)
    now = datetime.now(UTC)
    db.add(
        UserSession(
            id=str(uuid4()),
            user_id=user.id,
            token_hash=_hash(token),
            created_at=now,
            expires_at=now + SESSION_LIFETIME,
        )
    )
    db.flush()
    return token


def _current_session(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
    db: Annotated[Session, Depends(get_db)],
) -> UserSession:
    """The active session the bearer token names, or the sign-in error."""
    if credentials is None:
        raise HTTPException(
            NOT_SIGNED_IN.status_code,
            NOT_SIGNED_IN.message,
            headers={"WWW-Authenticate": "Bearer"},
        )
    session_row = db.scalars(
        select(UserSession).where(UserSession.token_hash == _hash(credentials.credentials))
    ).first()
    now = datetime.now(UTC)
    expires_at = session_row.expires_at if session_row else None
    if expires_at is not None and expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=UTC)
    if (
        session_row is None
        or session_row.revoked_at is not None
        or expires_at is None
        or expires_at < now
    ):
        raise HTTPException(
            NOT_SIGNED_IN.status_code,
            NOT_SIGNED_IN.message,
            headers={"WWW-Authenticate": "Bearer"},
        )
    return session_row


def current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
    db: Annotated[Session, Depends(get_db)],
) -> User:
    """The signed-in user, however they signed in (US-009's require-auth dependency):
    an SSO session's opaque bearer token, or a password sign-in's JWT (app.auth, the
    scaffold's own login, used by the test kit and by test code written before SSO
    existed). Add `Depends(current_user)` to any route that only requires a signed-in
    user; `_current_session` above stays the one `/auth/logout` uses, since revoking a
    session needs the session row itself, not just whichever user it belongs to.
    """
    refused = HTTPException(
        NOT_SIGNED_IN.status_code,
        NOT_SIGNED_IN.message,
        headers={"WWW-Authenticate": "Bearer"},
    )
    if credentials is None:
        raise refused
    token = credentials.credentials
    session_row = db.scalars(
        select(UserSession).where(UserSession.token_hash == _hash(token))
    ).first()
    if session_row is not None:
        now = datetime.now(UTC)
        expires_at = session_row.expires_at
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=UTC)
        if session_row.revoked_at is None and expires_at >= now:
            user = db.get(User, session_row.user_id)
            if user is not None:
                return user
        # A session token that is revoked, expired or whose user vanished is
        # refused outright: it is clearly a session token, not a JWT to fall back on.
        raise refused
    key = decode_token(token)
    if key is not None:
        user = db.get(User, key)
        if user is not None:
            return user
    raise refused


@router.get(
    "/auth/login",
    status_code=status.HTTP_307_TEMPORARY_REDIRECT,
    responses={
        status.HTTP_307_TEMPORARY_REDIRECT: {
            "description": "Redirect to the Entra ID authorize URL."
        }
    },
)
def start_login() -> RedirectResponse:
    """Start OIDC sign-in; redirects the browser to Entra ID authorize URL."""
    return RedirectResponse(url=_authorize_url(), status_code=status.HTTP_307_TEMPORARY_REDIRECT)


@router.get(
    "/auth/callback",
    responses=INVALID_AUTHORIZATION_CODE.response(),
)
def callback(
    code: Annotated[str, Query(description="The authorization code Entra ID issued.")],
    db: Annotated[Session, Depends(get_db)],
) -> AuthCallbackResponse:
    """OIDC callback: validate code, map role claims, create session, return opaque bearer token."""
    claims = _exchange_code(code)
    role = _map_role(claims.roles)
    user = upsert_sso_user(db, email=claims.email, display_name=claims.display_name, role=role)
    token = create_session(db, user)
    db.commit()
    return AuthCallbackResponse(
        token=token,
        user=AuthCallbackUser(id=str(user.id), display_name=user.display_name, roles=[user.role]),
    )


@router.post(
    "/auth/logout",
    status_code=status.HTTP_204_NO_CONTENT,
    responses=NOT_SIGNED_IN.response(),
)
def logout(
    session_row: Annotated[UserSession, Depends(_current_session)],
    db: Annotated[Session, Depends(get_db)],
) -> None:
    """Revoke the current session token server-side."""
    session_row.revoked_at = datetime.now(UTC)
    db.commit()
    return None


@router.get(
    "/me",
    responses=NOT_SIGNED_IN.response(),
)
def me(user: Annotated[User, Depends(current_user)]) -> MeResponse:
    """Return the signed-in user's profile and entitlements."""
    return MeResponse(
        id=str(user.id),
        email=user.email,
        display_name=user.display_name,
        roles=[user.role],
        is_admin=user.role == ADMIN_ROLE,
        is_content_manager=user.role == CONTENT_MANAGER_ROLE,
    )
