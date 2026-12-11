"""Pydantic request and response models.

One pair per entity in the approved data model, plus the placeholder every
generated route returns until it has been implemented. Every model is an ApiModel,
so its JSON uses camelCase names (app/api_model.py).
"""

from app.api_model import ApiModel


class StubResponse(ApiModel):
    """What a generated route returns until someone implements it.

    A stub that returns a typed body rather than raising keeps the service
    startable and its OpenAPI document complete, so the frontend can be built
    against the agreed shape while the handlers are still being written.
    """

    endpoint: str
    status: str = "not_implemented"
    detail: str = "Scaffolded from the approved API spec; no behaviour yet."


class UserCreate(ApiModel):
    email: str
    role: str


class UserRead(ApiModel):
    id: str
    email: str
    role: str


class AuthCallbackUser(ApiModel):
    """The signed-in user, as embedded in the OIDC callback's response."""

    id: str
    display_name: str
    roles: list[str]


class AuthCallbackResponse(ApiModel):
    """What GET /auth/callback returns once the OIDC code is validated."""

    token: str
    user: AuthCallbackUser


class MeResponse(ApiModel):
    """The signed-in user's profile and entitlements, returned by GET /me."""

    id: str
    email: str
    display_name: str
    roles: list[str]
    is_admin: bool
    is_content_manager: bool


class DocumentRead(ApiModel):
    """A document in the corpus, as returned by POST /documents and GET /documents (US-006)."""

    id: str
    file_name: str
    format: str
    status: str
    uploaded_at: str


class DocumentListResponse(ApiModel):
    """What GET /documents returns: every document the signed-in manager may see."""

    documents: list[DocumentRead]
