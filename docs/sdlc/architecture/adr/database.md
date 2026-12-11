<!-- sdlc:auto:start adr -->
# ADR-0003: Use PostgreSQL 16 for Database

Status: Accepted  
Date: 2026-12-11

## Context and Problem Statement

Which Database technology does the project use? Decided in architecture v1.

## Considered Options

- PostgreSQL 16
- MySQL
- MongoDB + a separate vector DB

## Decision Outcome

Chosen option: PostgreSQL 16, because One database holds users, roles, document metadata/tags, conversation history and the NERC-CIP audit log, and with the pgvector extension also stores embeddings so permission filter and vector search run in a single query — no sensitive grid data leaks across a separate search system (US-013).

## Consequences

At this corpus size pgvector with an IVFFlat/HNSW index is ample; a dedicated vector database would only add operational cost and a second residency boundary without benefit.
<!-- sdlc:auto:end adr -->