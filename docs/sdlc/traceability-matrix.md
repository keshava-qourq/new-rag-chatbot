# Traceability Matrix

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start legend -->
Built from recorded links, not written by a model: requirement key → plan item (`source_stable_key`) → development ticket (`stable_key`) → the ticket's test steps → the last live deployment that started after the work finished. **AC tests** counts the story's acceptance criteria that have a test case, and those whose test cases all passed in the latest finished E2E run. **Tests** counts the tests written for the story, and **Result** how many last passed, how many failed and when, as of this page's generation; the Documentation tab shows them live.
<!-- sdlc:auto:end legend -->

<!-- sdlc:auto:start matrix -->
| Requirement | Epic | Title | Plan items | Sprint | Design | Code | Commits | Ticket | Test step | Tests | Result | AC tests | Deployed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| US-001 | EPIC-001 | Ask a natural-language question in chat | US-001, US-001-T1, US-001-T2, US-001-T3 | 2 | GET /chat/conversations/{id}/messages, POST /chat/conversations, POST /chat/conversations/{id}/messages, api, azure_openai, conversations, document_chunks, frontend, messages, openai_embeddings, postgres | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-002 | EPIC-001 | Answers grounded strictly in indexed documents | US-002 | 2 | POST /chat/conversations/{id}/messages, api, azure_openai, document_chunks, messages, postgres | — | — | not started | not run | 0 | No tests | 0/1 tested · 0/1 passing | — |
| US-003 | EPIC-001 | Source citations and links | US-003 | 2 | GET /documents, POST /chat/conversations/{id}/messages, api, documents, frontend, messages, s3 | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-004 | EPIC-001 | Honest no-relevant-document response | US-004 | 2 | POST /chat/conversations/{id}/messages, api, azure_openai, document_chunks, messages, postgres | — | — | not started | not run | 0 | No tests | 0/1 tested · 0/1 passing | — |
| US-005 | EPIC-001 | Saved per-user conversation history | US-005 | 2 | GET /chat/conversations, GET /chat/conversations/{id}/messages, api, conversations, frontend, messages, postgres | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-006 | EPIC-002 | Upload documents into the corpus | US-006, US-006-T1, US-006-T2, US-006-T3 | 1 | GET /documents, POST /documents, api, documents, frontend, redis, s3 | .env.example, README.md, backend/alembic/versions/0003_add_documents.py, backend/app/errors.py, backend/app/main.py +11 more | 9e7e0c6 | delivered | failed | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-007 | EPIC-002 | Automatic indexing of uploads | US-007, US-007-T1, US-007-T2, US-007-T3 | 1 | GET /documents, api, document_chunks, documents, openai_embeddings, postgres, redis, s3, worker | README.md, backend/alembic/versions/0004_add_document_chunks.py, backend/app/indexing.py, backend/app/models.py, backend/app/services.py +6 more | 9c46214 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-008 | EPIC-002 | View, replace and delete documents | US-008 | 3 | DELETE /documents/{id}, GET /documents, PUT /documents/{id}, api, document_chunks, documents, frontend, s3, worker | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-009 | EPIC-003 | Sign in via organisation SSO | US-009, US-009-T1, US-009-T2, US-009-T3 | 1 | GET /auth/callback, GET /auth/login, GET /me, POST /auth/logout, api, entra_id, frontend, postgres, sessions, users | .env.example, README.md, backend/alembic/versions/0002_sso_sessions.py, backend/app/auth.py, backend/app/errors.py +36 more | 8e6911e | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-010 | EPIC-003 | Session expiry and sign-out end access | US-010 | 4 | POST /admin/users/{id}/deactivate, POST /auth/logout, api, postgres, sessions, users | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-011 | EPIC-003 | Assign roles to users | US-011 | 3 | GET /admin/users, POST /admin/users/{id}/roles, api, entra_id, postgres, roles, user_roles, users | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-012 | EPIC-003 | Assign documents to roles/teams | US-012 | 3 | POST /documents/{id}/entitlements, api, document_entitlements, documents, postgres, roles | — | — | not started | not run | 0 | No tests | 0/1 tested · 0/1 passing | — |
| US-013 | EPIC-003 | Permission-aware retrieval | US-013, US-013-T1, US-013-T2, US-013-T3 | 3 | POST /chat/conversations/{id}/messages, api, document_chunks, document_entitlements, postgres, user_roles | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-014 | EPIC-004 | Audit log of queries, answers and document access | US-014 | 3 | GET /audit, api, audit_log, postgres | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-015 | EPIC-004 | North American data residency | US-015 | 4 | audit_log, azure_openai, conversations, document_chunks, documents, openai_embeddings, postgres, s3 | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-016 | EPIC-004 | Scope boundary enforcement | US-016 | 4 | POST /chat/conversations/{id}/messages, api, azure_openai, messages | — | — | not started | not run | 0 | No tests | 0/1 tested · 0/1 passing | — |
| US-017 | EPIC-005 | Use the chatbot on a mobile browser | US-017 | 4 | frontend | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
<!-- sdlc:auto:end matrix -->
