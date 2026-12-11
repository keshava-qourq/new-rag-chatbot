"""Error codes the SSO auth endpoints return, beyond FastAPI's own validation errors.

One constant per error: the HTTP status it answers with, and the message a client sees
in `detail`. A route lists the errors it can return in its `responses=`, so they reach
the OpenAPI document and the generated client; the logic that implements the route later
raises `HTTPException(ERROR.status_code, ERROR.message)`.
"""

from dataclasses import dataclass

from fastapi import status


@dataclass(frozen=True)
class ApiError:
    status_code: int
    message: str

    def response(self) -> dict[int, dict[str, str]]:
        """This error, in the shape FastAPI's `responses=` expects."""
        return {self.status_code: {"description": self.message}}


INVALID_AUTHORIZATION_CODE = ApiError(
    status.HTTP_401_UNAUTHORIZED,
    "The authorization code is invalid or expired.",
)

NOT_SIGNED_IN = ApiError(
    status.HTTP_401_UNAUTHORIZED,
    "Sign in first.",
)

NOT_A_CONTENT_MANAGER = ApiError(
    status.HTTP_403_FORBIDDEN,
    "Only a content manager may do this.",
)

UNSUPPORTED_DOCUMENT_FORMAT = ApiError(
    status.HTTP_400_BAD_REQUEST,
    "Unsupported file format. Supported formats: PDF, Word, plain text, Markdown.",
)
