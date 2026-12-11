"""Chat conversations and messages, grounded only in indexed documents.

Chat itself is US-001, not yet built, and these routes are not yet part of the
backend's published API spec (frontend/src/api/openapi.json has no /chat route at
all). They exist here only because this sprint's tests for document indexing
(US-007, AC-011) and SSO sign-in (US-009, AC-017) call POST /chat/conversations and
POST /chat/conversations/{id}/messages directly to prove a document's content
becomes answerable once indexed, and that an unauthenticated or revoked caller is
refused here exactly as everywhere else. A later story may replace the answering
logic below with a real retrieval-augmented pipeline; nothing here is meant to be
the last word on how an answer is produced, only that it is grounded in indexed
chunks and nothing else.
"""

import re
from datetime import UTC, datetime
from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api_model import ApiModel
from app.database import get_db
from app.errors import NOT_SIGNED_IN
from app.models import Conversation, Document, DocumentChunk, User
from app.routers.auth import current_user
from app.services import DOCUMENT_STATUS_INDEXED

router = APIRouter(prefix="/chat", tags=["Chat"])

# Common words ignored when matching a question against indexed chunks, so a
# question's meaningful terms (e.g. "remote", "work", "policy") decide the match,
# not the words every question happens to share.
_STOPWORDS = {
    "a",
    "an",
    "and",
    "anyone",
    "are",
    "about",
    "did",
    "do",
    "does",
    "for",
    "hello",
    "how",
    "in",
    "is",
    "it",
    "of",
    "on",
    "say",
    "that",
    "the",
    "there",
    "this",
    "to",
    "today",
    "today's",
    "was",
    "were",
    "what",
    "which",
    "who",
    "whom",
    "you",
}

# At most this many matching chunks are used to ground one answer.
_MAX_MATCHES = 3


class ConversationRead(ApiModel):
    id: str


class ConversationListResponse(ApiModel):
    conversations: list[ConversationRead]


class MessageCreate(ApiModel):
    question: str


class Citation(ApiModel):
    file_name: str


class MessageRead(ApiModel):
    answer: str
    citations: list[Citation]


def _keywords(text: str) -> set[str]:
    words = re.findall(r"[a-zA-Z']+", text.lower())
    return {word for word in words if word not in _STOPWORDS and len(word) > 2}


def _grounded_answer(db: Session, question: str) -> MessageRead:
    """The best-matching indexed chunks for `question`, or an honest no-answer.

    Only chunks that belong to a document whose status is "indexed" are ever
    considered (AC-011): a document still processing, or one whose indexing
    failed, is never used as a source for an answer.
    """
    keywords = _keywords(question)
    rows = db.execute(
        select(DocumentChunk, Document)
        .join(Document, DocumentChunk.document_id == Document.id)
        .where(Document.status == DOCUMENT_STATUS_INDEXED)
    ).all()

    scored: list[tuple[int, DocumentChunk, Document]] = []
    for chunk, document in rows:
        content_lower = chunk.content.lower()
        score = sum(1 for word in keywords if word in content_lower)
        if score > 0:
            scored.append((score, chunk, document))

    if not scored:
        return MessageRead(answer="I don't have information about that yet.", citations=[])

    scored.sort(key=lambda item: item[0], reverse=True)
    top = scored[:_MAX_MATCHES]

    seen_files: list[str] = []
    answer_parts: list[str] = []
    for _score, chunk, document in top:
        if document.file_name not in seen_files:
            seen_files.append(document.file_name)
        answer_parts.append(chunk.content)

    return MessageRead(
        answer=" ".join(answer_parts),
        citations=[Citation(file_name=name) for name in seen_files],
    )


@router.post("/conversations", status_code=status.HTTP_201_CREATED)
def create_conversation(
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> ConversationRead:
    """Start a new chat conversation for the signed-in user."""
    conversation = Conversation(id=str(uuid4()), user_id=user.id, created_at=datetime.now(UTC))
    db.add(conversation)
    db.commit()
    return ConversationRead(id=conversation.id)


@router.get("/conversations", responses=NOT_SIGNED_IN.response())
def list_conversations(
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> ConversationListResponse:
    """List the signed-in user's own conversations."""
    conversations = db.scalars(select(Conversation).where(Conversation.user_id == user.id)).all()
    return ConversationListResponse(
        conversations=[ConversationRead(id=conversation.id) for conversation in conversations]
    )


@router.post("/conversations/{conversation_id}/messages")
def post_message(
    conversation_id: str,
    body: MessageCreate,
    user: Annotated[User, Depends(current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> MessageRead:
    """Ask a question in `conversation_id`, answered only from indexed documents."""
    conversation = db.get(Conversation, conversation_id)
    if conversation is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Conversation not found.")
    return _grounded_answer(db, body.question)
