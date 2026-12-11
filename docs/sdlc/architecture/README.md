# Architecture

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Overview

### ARCH-OVERVIEW · approved · source: architecture:summary

Overall approved (v1) architecture for a permission-aware RAG chatbot serving an energy utility's internal staff and field crews, with retrieval strictly filtered by role entitlements and all data kept in a North American AWS region.

Content managers upload PDF/Word/text/Markdown to S3; a Redis-queued background worker parses, chunks, embeds (OpenAI embeddings) and stores vectors with pgvector in PostgreSQL 16 alongside metadata, role/team tags, users, conversation history and a tamper-resistant NERC-CIP audit log. Staff sign in via Microsoft Entra ID (OIDC); FastAPI 0.115 issues a server-side session and opaque bearer token. A React 19 SPA sends that token on every call, streams grounded answers token-by-token from Azure OpenAI, and shows clickable citations. Every vector query is filtered by the signed-in user's role entitlements so restricted grid/asset documents never reach unentitled users, and the bot answers honestly when nothing relevant is found.

### ARCH-COMP-FRONTEND · approved · source: architecture:component:frontend

Chat Web App: a React 19 responsive SPA handling sign-in redirect, streaming chat with citations, conversation history, and document-management screens.

Responsive single-page app for all staff; content managers and admins additionally get document management screens. Streams answers token-by-token and renders clickable citations across devices.

**Related:** ARCH-CP-QA, ARCH-CP-SSO

### ARCH-COMP-API · approved · source: architecture:component:api

RAG API: FastAPI 0.115 service serving the REST/streaming API.

Responsibilities: OIDC login callback and opaque session tokens, permission-aware retrieval and answer generation, document CRUD, role/entitlement management, and audit logging.

**Related:** ARCH-CP-QA, ARCH-CP-UPLOAD, ARCH-CP-SSO, ARCH-DATA-MODEL, ARCH-API-SURFACE

### ARCH-COMP-WORKER · approved · source: architecture:component:worker

Indexing Worker: Python RQ background consumer on the same FastAPI 0.115 codebase, processing the Redis indexing queue.

Downloads uploaded files from S3, parses/chunks PDF/Word/text/Markdown, calls the embeddings model, writes chunks and vectors to PostgreSQL, and updates indexing status.

**Related:** ARCH-CP-UPLOAD

### ARCH-COMP-POSTGRES · approved · source: architecture:component:postgres

PostgreSQL 16 with pgvector is the single source of truth for users, roles, assignments, document metadata/role-team tags, chunks and embeddings, conversation history and the audit log.

Permission filter and vector search run in one query, so sensitive data cannot leak across a separate search system.

**Related:** ARCH-CP-QA, ARCH-CP-UPLOAD, ARCH-DATA-MODEL

### ARCH-COMP-REDIS · approved · source: architecture:component:redis

Indexing Queue: Redis 7 holds background indexing/re-indexing jobs.

Decouples uploads from chat so uploads never block chat requests.

**Related:** ARCH-CP-UPLOAD

### ARCH-COMP-S3 · approved · source: architecture:component:s3

Document Store: Amazon S3, North American bucket, durable storage of original uploaded files.

Citations link back to the real source file stored here.

**Related:** ARCH-CP-UPLOAD

### ARCH-COMP-AZURE-OPENAI · approved · source: architecture:component:azure_openai

Azure OpenAI generates grounded answers from retrieved passages.

Operated under a US no-training/no-retention agreement.

**Related:** ARCH-CP-QA

### ARCH-COMP-OPENAI-EMBEDDINGS · approved · source: architecture:component:openai_embeddings

OpenAI Embeddings turns document chunks and queries into vectors.

Deployed as the embeddings model in the same Azure OpenAI US resource as the LLM.

**Related:** ARCH-CP-UPLOAD, ARCH-CP-QA

### ARCH-COMP-ENTRA-ID · approved · source: architecture:component:entra_id

Microsoft Entra ID provides organisation SSO (OIDC) for staff.

Authenticates staff and supplies role/group claims that are mapped to entitlements.

**Related:** ARCH-CP-SSO

### ARCH-CP-QA · approved · source: architecture:critical_path:permission-aware-qa

Permission-aware question answering: a signed-in user's question is embedded and matched only against entitled documents, with a grounded streamed answer or an honest no-answer.

The API resolves the user's roles, embeds the query, runs a single pgvector similarity search filtered to entitled documents. If passages are found it streams a grounded answer from Azure OpenAI with citations; otherwise it returns an honest no-answer. The full interaction is written to the audit log.

**Related:** ARCH-COMP-API, ARCH-COMP-POSTGRES, ARCH-COMP-AZURE-OPENAI, ARCH-COMP-OPENAI-EMBEDDINGS

### ARCH-CP-UPLOAD · approved · source: architecture:critical_path:document-upload-indexing

Document upload and background indexing: a content manager's upload is validated, stored, queued and asynchronously parsed/embedded/indexed.

The API validates the format, stores the original in S3, creates a document row with status processing, and enqueues an indexing job. The worker parses and chunks the file, embeds the chunks, writes vectors to pgvector, and sets status indexed or failed.

**Related:** ARCH-COMP-API, ARCH-COMP-S3, ARCH-COMP-REDIS, ARCH-COMP-WORKER, ARCH-COMP-POSTGRES, ARCH-COMP-OPENAI-EMBEDDINGS

### ARCH-CP-SSO · approved · source: architecture:critical_path:sso-sign-in

SSO sign-in with opaque session token: unauthenticated users are redirected to Entra ID; on callback the API issues an opaque bearer token backed by a server-side session.

The API validates the OIDC token, maps role/group claims (or falls back to admin-assigned roles), creates a server-side session, and returns an opaque bearer token the SPA stores and sends on every call. Sign-out, expiry or deactivation revokes the session server-side.

**Related:** ARCH-COMP-API, ARCH-COMP-ENTRA-ID, ARCH-COMP-FRONTEND

### ARCH-DATA-MODEL · approved · source: architecture:entities

Approved data model spans identity, content, chat and audit concerns in a single PostgreSQL database.

Entities: users (id, oidc_subject, email, display_name, is_active, created_at); roles (id, name, is_admin, is_content_manager, description); user_roles (id, user_id, role_id, source, assigned_at); documents (id, title, file_type, s3_key, status, version, uploaded_by, created_at, updated_at); document_entitlements (id, document_id, role_id); document_chunks (id, document_id, chunk_index, content, embedding, page_ref); conversations (id, user_id, title, created_at); messages (id, conversation_id, role, content, citations, created_at); sessions (id, user_id, token_hash, expires_at, revoked_at, created_at); audit_log (id, user_id, event_type, query_text, answer_text, document_ids, created_at).

**Related:** ARCH-COMP-POSTGRES

### ARCH-API-SURFACE · approved · source: architecture:endpoints

16 REST/streaming endpoints cover auth, chat, document management, entitlements, admin and audit review.

Auth: GET /auth/login, GET /auth/callback, POST /auth/logout, GET /me. Chat: POST/GET /chat/conversations, GET /chat/conversations/{id}/messages (owner-only), POST /chat/conversations/{id}/messages (streams grounded answer/citations or honest no-answer, entitlement-filtered, audit-logged). Documents (content managers only unless noted): POST /documents (upload, stores to S3, status processing, enqueues indexing), GET /documents (manager-scoped list with status), PUT /documents/{id} (new version, supersedes and re-indexes), DELETE /documents/{id} (removes from S3 and chunks). POST /documents/{id}/entitlements (admins only, assigns roles/teams). Admin: GET /admin/users, POST /admin/users/{id}/roles, POST /admin/users/{id}/deactivate (revokes all sessions immediately). Audit: GET /audit (authorised reviewers only, read-only).

**Related:** ARCH-COMP-API

### ARCH-DEPLOYMENT · approved · source: architecture:deployment_nodes

Approved deployment topology places all first-party compute and data stores in a North American AWS region, with managed SaaS for identity and Azure OpenAI in a US region under a no-training/no-retention agreement.

SPA Host: static React 19 build on S3 + CloudFront (or equivalent), browser-delivered. API Service: FastAPI 0.115 on Python 3.12/Uvicorn container, AWS ECS/Fargate, North America. Indexing Worker: RQ worker on shared Python 3.12 container, AWS, North America. PostgreSQL: Amazon RDS for PostgreSQL 16 with pgvector, North America, encrypted at rest. Redis: redis:7-alpine container or ElastiCache, North America. S3 Bucket: US/Canada region, encrypted at rest, private. Azure OpenAI: LLM + embeddings deployments in a US region, no-training/no-retention agreement. Entra ID: managed SaaS identity provider.

**Related:** ARCH-COMP-FRONTEND, ARCH-COMP-API, ARCH-COMP-WORKER, ARCH-COMP-POSTGRES, ARCH-COMP-REDIS, ARCH-COMP-S3, ARCH-COMP-AZURE-OPENAI, ARCH-COMP-ENTRA-ID

### ARCH-TECH-FRONTEND · approved · source: architecture:technology:Frontend

React 19 chosen over Vue/Angular for the responsive SPA.

Delivers a responsive SPA that streams answers token-by-token, keeps scrollback of saved conversations, and renders clickable citations across phone, tablet and desktop browsers (NFR-009). Reads the API base URL from VITE_API_BASE_URL and sends Authorization: Bearer on every call.

**Related:** NFR-009

### ARCH-TECH-BACKEND · approved · source: architecture:technology:Backend

FastAPI 0.115 chosen over Django REST Framework/Flask for the RAG orchestration and streaming API.

Hosts chunking, embeddings, permission-aware retrieval and LLM calls in Python's document/LLM ecosystem; serves a streaming API to the React UI; uses async to handle hundreds-to-low-thousands of staff. Also runs the OIDC callback, session issuance and audit logging.

### ARCH-TECH-DATABASE · approved · source: architecture:technology:Database

PostgreSQL 16 chosen over MySQL or MongoDB+separate vector DB.

One database holds users, roles, document metadata/tags, conversation history and the NERC-CIP audit log; with pgvector it also stores embeddings so the permission filter and vector search run in a single query, preventing sensitive grid data from leaking across a separate search system (US-013).

**Related:** US-013

### ARCH-TECH-CLOUD · approved · source: architecture:technology:Cloud

AWS chosen over Azure/GCP as the governed North American cloud.

Mature US/Canada regions pin documents (S3), embeddings and audit logs (RDS PostgreSQL) and the application in one governed North American environment with the account controls, encryption, logging and network isolation a NERC-CIP audit expects (NFR-007).

**Related:** NFR-007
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
