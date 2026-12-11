# Architecture

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Overview

### ARCH-001 · approved · source: architecture:summary

Permission-aware RAG chatbot: S3-stored documents are parsed/embedded by a Redis-driven background worker into pgvector/PostgreSQL; a FastAPI backend handles SSO, retrieval, and streaming Azure OpenAI answers to a React SPA, filtered by role entitlements, with a NERC-CIP-oriented audit log.

Content managers upload PDF/Word/text/Markdown into S3; background worker (Redis queue) parses, chunks, embeds (OpenAI embeddings) and stores vectors with pgvector in PostgreSQL 16, alongside metadata, role/team tags, users, conversation history, and a tamper-resistant audit log. Staff sign in via Microsoft Entra ID (OIDC); FastAPI 0.115 issues a server-side session and opaque bearer token. React 19 SPA sends Authorization: Bearer on every call, streams grounded answers token-by-token from Azure OpenAI with clickable citations. Every vector query is filtered by the signed-in user's role entitlements so restricted documents never reach unentitled users; honest no-answer when nothing relevant is found. All data stays in a North American AWS region for residency/critical-infrastructure expectations.

### ARCH-002 · approved · source: architecture:components

Eight components: React SPA, FastAPI API, Python/RQ indexing worker, PostgreSQL+pgvector, Redis queue, S3 document store, Azure OpenAI (LLM), OpenAI embeddings, and Microsoft Entra ID.

- frontend: Chat Web App (React 19) -- sign-in redirect, streaming chat with citations, conversation history, document management screens.
- api: RAG API (FastAPI 0.115) -- OIDC callback/session tokens, permission-aware retrieval and generation, document CRUD, role/entitlement management, audit logging.
- worker: Indexing Worker (Python RQ) -- consumes Redis queue, downloads from S3, parses/chunks, embeds, writes to PostgreSQL, updates status.
- postgres: PostgreSQL 16 + pgvector -- single source of truth: users, roles, assignments, document metadata/tags, chunks/embeddings, conversation history, audit log; permission filter and vector search run in one query.
- redis: Indexing Queue (Redis 7) -- holds background jobs so uploads never block chat.
- s3: Document Store (Amazon S3) -- durable original-file storage in North American bucket for citation links.
- azure_openai: Azure OpenAI (LLM) -- grounded answer generation under US no-training/no-retention agreement.
- openai_embeddings: OpenAI Embeddings -- chunk/query vectorization, deployed in same Azure OpenAI US resource.
- entra_id: Microsoft Entra ID -- organisation SSO (OIDC), supplies role/group claims.

### ARCH-003 · approved · source: architecture:critical_paths

Three critical paths: permission-aware Q&A, document upload/background indexing, and SSO sign-in with opaque session tokens.

1. Permission-aware question answering: resolves user roles, embeds the query, runs a single pgvector similarity search filtered to entitled documents, streams a grounded answer with citations if passages found, otherwise an honest no-answer; full interaction written to audit log.
2. Document upload and background indexing: API validates format, stores original in S3, creates document row (status processing), enqueues indexing job; worker parses, chunks, embeds, writes vectors, sets status indexed or failed.
3. SSO sign-in with opaque session token: unauthenticated user redirected to Entra ID; callback validates OIDC token, maps role/group claims (or falls back to admin-assigned roles), creates server-side session, returns opaque bearer token; sign-out, expiry or deactivation revokes the session server-side.

**Related:** US-001, US-013, US-006, US-007, US-009, US-010

### ARCH-004 · approved · source: architecture:entities

Ten core entities covering users/roles, documents/chunks, conversations/messages, sessions, and the audit log.

users(id, oidc_subject, email, display_name, is_active, created_at); roles(id, name, is_admin, is_content_manager, description); user_roles(id, user_id, role_id, source, assigned_at); documents(id, title, file_type, s3_key, status, version, uploaded_by, created_at, updated_at); document_entitlements(id, document_id, role_id); document_chunks(id, document_id, chunk_index, content, embedding, page_ref); conversations(id, user_id, title, created_at); messages(id, conversation_id, role, content, citations, created_at); sessions(id, user_id, token_hash, expires_at, revoked_at, created_at); audit_log(id, user_id, event_type, query_text, answer_text, document_ids, created_at).

### ARCH-005 · approved · source: architecture:endpoints

17 REST/streaming endpoints covering auth, chat, document management, admin role/entitlement management, and audit review.

Auth: GET /auth/login, GET /auth/callback, POST /auth/logout, GET /me.
Chat: POST/GET /chat/conversations, GET /chat/conversations/{id}/messages, POST /chat/conversations/{id}/messages (streams grounded answer or honest no-answer, filtered to entitled documents, writes audit record).
Documents: POST /documents (content managers only), GET /documents, PUT /documents/{id} (replace & re-index), DELETE /documents/{id}.
Admin: POST /documents/{id}/entitlements, GET /admin/users, POST /admin/users/{id}/roles, POST /admin/users/{id}/deactivate.
Audit: GET /audit (authorised reviewers only, read-only).

### ARCH-006 · approved · source: architecture:deployment_nodes

All compute and data nodes run in North American AWS regions (or managed SaaS equivalents), with RDS and S3 encrypted at rest.

SPA Host: static React 19 build on S3+CloudFront or equivalent. API Service: FastAPI on Python 3.12/Uvicorn, AWS ECS/Fargate, North America. Indexing Worker: RQ worker, same codebase, Python 3.12 container, AWS North America. PostgreSQL: Amazon RDS for PostgreSQL 16 with pgvector, North America, encrypted at rest. Redis: redis:7-alpine (or ElastiCache), North America. S3 Bucket: US/Canada region, encrypted at rest, private. Azure OpenAI: US region, no-training/no-retention agreement, hosts LLM + embeddings deployments. Entra ID: managed SaaS identity provider.

**Related:** NFR-007

### ARCH-007 · approved · source: architecture:technology_decisions

Rationale recorded for each major technology choice, each with alternatives considered.

Frontend: React 19 (alt: Vue, Angular) -- streams answers token-by-token, scrollback history, clickable citations, responsive across devices (NFR-009); reads VITE_API_BASE_URL, sends Authorization: Bearer.
Backend: FastAPI 0.115 (alt: Django REST Framework, Flask) -- hosts RAG orchestration, async streaming API, handles OIDC callback/session/audit logging.
Database: PostgreSQL 16 (alt: MySQL, MongoDB + separate vector DB) -- single DB for users/roles/metadata/history/audit plus pgvector embeddings, enabling single-query permission-aware retrieval (US-013).
Cloud: AWS (alt: Azure, GCP) -- mature US/Canada regions pin S3, RDS and app together with governance/encryption/logging/network isolation expected for a NERC-CIP audit (NFR-007).

**Related:** NFR-009, US-013, NFR-007
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start building-blocks -->
## Building Block View

| ID | Name | Technology | Responsibility | Depends on |
|---|---|---|---|---|
| frontend | Chat Web App | React 19 | Responsive SPA for sign-in redirect, chat with streaming answers and citations, conversation history, and document management screens for content managers and admins. | api |
| api | RAG API | FastAPI 0.115 | Serves the REST/streaming API: OIDC login callback and opaque session tokens, permission-aware retrieval and answer generation, document CRUD, role and entitlement management, and audit logging. | postgres, redis, s3, azure_openai, openai_embeddings, entra_id |
| worker | Indexing Worker | Python (RQ) on FastAPI 0.115 codebase | Background consumer of the Redis queue that downloads uploaded files from S3, parses/chunks PDF/Word/text/Markdown, calls the embeddings model, and writes chunks and vectors to PostgreSQL, updating indexing status. | postgres, redis, s3, openai_embeddings |
| postgres | PostgreSQL + pgvector | PostgreSQL 16 (pgvector extension) | Single source of truth: users, roles, assignments, document metadata and role/team tags, chunks and embeddings (pgvector), conversation history, and the audit log. Permission filter and vector search run in one query. | — |
| redis | Indexing Queue | Redis 7 | Holds background indexing/re-indexing jobs so uploads never block chat requests. | — |
| s3 | Document Store | Amazon S3 | Durable storage of original uploaded files in a North American bucket so citations link back to the real source. | — |
| azure_openai | Azure OpenAI (LLM) | Azure OpenAI | Generates grounded answers from retrieved passages under a US no-training/no-retention agreement. | — |
| openai_embeddings | OpenAI Embeddings | OpenAI embeddings | Turns document chunks and queries into vectors, deployed as the embeddings model in the same Azure OpenAI US resource. | — |
| entra_id | Microsoft Entra ID | Microsoft Entra ID (Azure AD) | Organisation SSO (OIDC) that authenticates staff and supplies role/group claims mapped to entitlements. | — |

```mermaid
graph TD
  c_frontend["Chat Web App"]
  c_api["RAG API"]
  c_worker["Indexing Worker"]
  c_postgres["PostgreSQL + pgvector"]
  c_redis["Indexing Queue"]
  c_s3["Document Store"]
  c_azure_openai["Azure OpenAI (LLM)"]
  c_openai_embeddings["OpenAI Embeddings"]
  c_entra_id["Microsoft Entra ID"]
  c_frontend --> c_api
  c_api --> c_postgres
  c_api --> c_redis
  c_api --> c_s3
  c_api --> c_azure_openai
  c_api --> c_openai_embeddings
  c_api --> c_entra_id
  c_worker --> c_postgres
  c_worker --> c_redis
  c_worker --> c_s3
  c_worker --> c_openai_embeddings
```
<!-- sdlc:auto:end building-blocks -->

<!-- sdlc:auto:start runtime -->
## Runtime View

### Permission-aware question answering

A signed-in user asks a question. The API resolves the user's roles, embeds the query, runs a single pgvector similarity search filtered to entitled documents, and if passages are found streams a grounded answer from Azure OpenAI with citations; otherwise returns an honest no-answer. The full interaction is written to the audit log.

- **Components:** frontend, api, postgres, openai_embeddings, azure_openai
- **Modules:** chat_router, retrieval_service, entitlement_service, answer_service, audit_service
- **Key functions:** resolve_entitlements(user_id), embed_query(text), search_chunks(query_vec, allowed_doc_ids, k), stream_answer(question, passages), record_audit(user_id, query, answer, doc_ids)

```mermaid
sequenceDiagram
  participant U as React SPA
  participant A as RAG API
  participant E as OpenAI Embeddings
  participant P as PostgreSQL+pgvector
  participant L as Azure OpenAI
  U->>A: POST /chat/messages (Bearer token)
  A->>A: validate session, resolve roles
  A->>E: embed query
  E-->>A: query vector
  A->>P: vector search filtered by entitled doc ids
  P-->>A: top passages or none
  alt passages found
    A->>L: generate grounded answer from passages
    L-->>A: streamed tokens
    A-->>U: stream answer with citations
  else nothing relevant
    A-->>U: no relevant document found
  end
  A->>P: write audit record
```

### Document upload and background indexing

A content manager uploads a supported file. The API validates the format, stores the original in S3, creates a document row with status processing, and enqueues an indexing job. The worker parses and chunks the file, embeds the chunks, writes vectors to pgvector, and sets status indexed or failed.

- **Components:** frontend, api, s3, redis, worker, openai_embeddings, postgres
- **Modules:** documents_router, storage_service, queue_service, indexing_worker, chunker
- **Key functions:** validate_format(file), put_object(bucket, key, bytes), enqueue_index(document_id), parse_and_chunk(file), embed_chunks(chunks), upsert_vectors(document_id, chunks, vectors), set_status(document_id, status)

```mermaid
sequenceDiagram
  participant U as React SPA
  participant A as RAG API
  participant S as S3
  participant Q as Redis Queue
  participant W as Indexing Worker
  participant E as OpenAI Embeddings
  participant P as PostgreSQL+pgvector
  U->>A: POST /documents (file, Bearer token)
  A->>A: check content-manager role and format
  A->>S: store original file
  A->>P: create document status processing
  A->>Q: enqueue index job
  A-->>U: 202 document queued
  W->>Q: pick up job
  W->>S: download file
  W->>W: parse and chunk
  W->>E: embed chunks
  E-->>W: vectors
  W->>P: upsert chunks and vectors
  W->>P: set status indexed or failed
```

### SSO sign-in with opaque session token

An unauthenticated user is redirected to Entra ID. On callback the API validates the OIDC token, maps role/group claims (or falls back to admin-assigned roles), creates a server-side session, and returns an opaque bearer token the SPA stores and sends on every call. Sign-out, expiry or deactivation revokes the session server-side.

- **Components:** frontend, api, entra_id, postgres
- **Modules:** auth_router, oidc_service, session_service, entitlement_service
- **Key functions:** build_authorize_url(state), exchange_code(code), map_claims_to_roles(claims), create_session(user_id), revoke_session(token), validate_session(token)

```mermaid
sequenceDiagram
  participant U as React SPA
  participant A as RAG API
  participant I as Entra ID
  participant P as PostgreSQL
  U->>A: GET /auth/login
  A-->>U: redirect to Entra authorize URL
  U->>I: authenticate
  I-->>U: redirect with code
  U->>A: GET /auth/callback?code
  A->>I: exchange code for tokens
  I-->>A: id token with role claims
  A->>P: upsert user and map roles
  A->>P: create session row
  A-->>U: opaque session token in body
  U->>A: subsequent calls with Authorization Bearer token
```
<!-- sdlc:auto:end runtime -->

<!-- sdlc:auto:start deployment-view -->
## Deployment View

| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| SPA Host | Static React 19 build (S3 + CloudFront or equivalent static host) | Browser-delivered static assets | CDN-cached static delivery | dev |
| API Service | FastAPI 0.115 (RAG API) | Python 3.12 / Uvicorn container on AWS (ECS/Fargate) in a North American region | Horizontal, 1-3 tasks for dev | dev |
| Indexing Worker | RQ worker (shared Python codebase) | Python 3.12 container on AWS in a North American region | Horizontal by queue depth, 1 task for dev | dev |
| PostgreSQL | PostgreSQL 16 with pgvector | Amazon RDS for PostgreSQL 16 in a North American region, encrypted at rest | Single instance for dev | dev |
| Redis | Redis 7 queue | redis:7-alpine container (or ElastiCache) in a North American region | Single node for dev | dev |
| S3 Bucket | Amazon S3 document store | S3 bucket in a US/Canada region, encrypted at rest, private | Managed | dev |
| Azure OpenAI | Azure OpenAI (LLM + embeddings deployments) | Azure OpenAI US region with no-training/no-retention agreement | Managed SaaS | dev |
| Entra ID | Microsoft Entra ID (OIDC) | Managed SaaS identity provider | Managed | dev |

| Source | Target | Protocol |
|---|---|---|
| SPA Host | API Service | HTTPS |
| API Service | PostgreSQL | TLS/PostgreSQL |
| API Service | Redis | TCP/Redis |
| API Service | S3 Bucket | HTTPS |
| API Service | Azure OpenAI | HTTPS |
| API Service | Entra ID | HTTPS/OIDC |
| Indexing Worker | Redis | TCP/Redis |
| Indexing Worker | PostgreSQL | TLS/PostgreSQL |
| Indexing Worker | S3 Bucket | HTTPS |
| Indexing Worker | Azure OpenAI | HTTPS |

```mermaid
graph LR
  n_SPA_Host["SPA Host<br/>Static React 19 build (S3 + CloudFront or equivalent static host)"]
  n_API_Service["API Service<br/>FastAPI 0.115 (RAG API)"]
  n_Indexing_Worker["Indexing Worker<br/>RQ worker (shared Python codebase)"]
  n_PostgreSQL["PostgreSQL<br/>PostgreSQL 16 with pgvector"]
  n_Redis["Redis<br/>Redis 7 queue"]
  n_S3_Bucket["S3 Bucket<br/>Amazon S3 document store"]
  n_Azure_OpenAI["Azure OpenAI<br/>Azure OpenAI (LLM + embeddings deployments)"]
  n_Entra_ID["Entra ID<br/>Microsoft Entra ID (OIDC)"]
  n_SPA_Host -->|"HTTPS"| n_API_Service
  n_API_Service -->|"TLS/PostgreSQL"| n_PostgreSQL
  n_API_Service -->|"TCP/Redis"| n_Redis
  n_API_Service -->|"HTTPS"| n_S3_Bucket
  n_API_Service -->|"HTTPS"| n_Azure_OpenAI
  n_API_Service -->|"HTTPS/OIDC"| n_Entra_ID
  n_Indexing_Worker -->|"TCP/Redis"| n_Redis
  n_Indexing_Worker -->|"TLS/PostgreSQL"| n_PostgreSQL
  n_Indexing_Worker -->|"HTTPS"| n_S3_Bucket
  n_Indexing_Worker -->|"HTTPS"| n_Azure_OpenAI
```
<!-- sdlc:auto:end deployment-view -->

<!-- sdlc:auto:start decisions -->
## Architecture Decisions

| Layer | Choice | ADR |
|---|---|---|
| Frontend | React 19 | [ADR-0001](adr/frontend.md) |
| Backend | FastAPI 0.115 | [ADR-0002](adr/backend.md) |
| Database | PostgreSQL 16 | [ADR-0003](adr/database.md) |
| Cloud | AWS | [ADR-0004](adr/cloud.md) |
<!-- sdlc:auto:end decisions -->

<!-- sdlc:auto:start links -->
## Related Documents

- [Data Model](data-model.md)
- [API Specification](api/openapi.yaml)
- [Architecture Decision Records](adr/README.md)
<!-- sdlc:auto:end links -->
