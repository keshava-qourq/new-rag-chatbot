"""SQLAlchemy models: one class per entity in the approved data model."""

from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    # Nullable: a user who only ever signs in through SSO (US-009) never gets one.
    password_hash: Mapped[str | None] = mapped_column(String(255), nullable=True)
    role: Mapped[str] = mapped_column(String(50), nullable=False)
    # The name the identity provider (or the sign-up form) gave; "" until one is known.
    display_name: Mapped[str] = mapped_column(String(255), nullable=False, server_default="")


class Document(Base):
    """A file in the corpus (US-006): stored, queued for indexing, then indexed."""

    __tablename__ = "documents"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    file_name: Mapped[str] = mapped_column(String(255), nullable=False)
    format: Mapped[str] = mapped_column(String(20), nullable=False)
    # Where the file lives in the object store, relative to its bucket/root.
    storage_key: Mapped[str] = mapped_column(String(512), nullable=False)
    # "processing" (just uploaded, indexing queued) or "indexed" (NFR-001 ran it).
    status: Mapped[str] = mapped_column(String(20), nullable=False, server_default="processing")
    uploaded_by: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    uploaded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)


class UserSession(Base):
    """An opaque-token session, created at OIDC sign-in and revoked at sign-out (US-009)."""

    __tablename__ = "sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    # The token is never stored in the clear: only its hash, so a leaked database row
    # cannot be replayed as a bearer token.
    token_hash: Mapped[str] = mapped_column(String(64), nullable=False, unique=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
