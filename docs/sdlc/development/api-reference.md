# API Reference

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start endpoints -->
| Method | Path | Handler | Source | Summary |
|---|---|---|---|---|
| GET | /auth/callback | callback | `backend/app/routers/auth.py:198` | — |
| GET | /auth/login | start_login | `backend/app/routers/auth.py:184` | Start OIDC sign-in; redirects the browser to Entra ID authorize URL. |
| POST | /auth/login | login | `backend/app/auth.py:173` | — |
| POST | /auth/logout | logout | `backend/app/routers/auth.py:218` | — |
| GET | /auth/me | me | `backend/app/auth.py:181` | — |
| GET | /chat/conversations | list_conversations | `backend/app/routers/chat.py:153` | — |
| POST | /chat/conversations | create_conversation | `backend/app/routers/chat.py:141` | — |
| POST | /chat/conversations/{conversation_id}/messages | post_message | `backend/app/routers/chat.py:165` | — |
| GET | /documents | list_documents | `backend/app/routers/documents.py:82` | — |
| POST | /documents | upload_document | `backend/app/routers/documents.py:37` | — |
| GET | /health | health | `backend/app/main.py:93` | Liveness probe, and the only route here that is not a stub. |
| GET | /me | me | `backend/app/routers/auth.py:233` | Return the signed-in user's profile and entitlements. |
<!-- sdlc:auto:end endpoints -->

<!-- sdlc:auto:start drift -->
**Designed but missing:**

- DELETE /documents/{id}
- GET /admin/users
- GET /audit
- GET /chat/conversations/{id}/messages
- POST /admin/users/{id}/deactivate
- POST /admin/users/{id}/roles
- POST /chat/conversations/{id}/messages
- POST /documents/{id}/entitlements
- PUT /documents/{id}

**Code only:**

- GET /auth/me
- POST /auth/login
- POST /chat/conversations/{conversation_id}/messages
<!-- sdlc:auto:end drift -->

<!-- sdlc:auto:start source -->
Generated from commit `ba7f717`
<!-- sdlc:auto:end source -->
