<!-- sdlc:auto:start adr -->
# ADR-0002: Use FastAPI 0.115 for Backend

Status: Accepted  
Date: 2026-12-11

## Context and Problem Statement

Which Backend technology does the project use? Decided in architecture v1.

## Considered Options

- FastAPI 0.115
- Django REST Framework
- Flask

## Decision Outcome

Chosen option: FastAPI 0.115, because Hosts the RAG orchestration (chunking, embeddings, permission-aware retrieval, LLM calls) in Python's richest document/LLM ecosystem, serves a streaming API to the React UI, and uses async to handle hundreds-to-low-thousands of staff. Also runs the OIDC callback, session issuance and audit logging.

## Consequences

Background indexing must run out-of-process (an RQ worker on Redis) so long parse/embed jobs never block chat requests (NFR-001).
<!-- sdlc:auto:end adr -->