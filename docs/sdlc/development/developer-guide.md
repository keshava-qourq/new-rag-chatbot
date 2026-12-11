# Developer Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start status -->
_Up to date._
<!-- sdlc:auto:end status -->

<!-- sdlc:auto:start source -->
Generated from commit `ba7f717` · model `claude-sonnet-5`
<!-- sdlc:auto:end source -->

<!-- sdlc:auto:start overview -->
NEW RAG CHATBOT is a Quorq-generated repository holding two separate apps for a retrieval-augmented chatbot: a FastAPI backend (Python, SQLAlchemy/Alembic, PostgreSQL in production, SQLite by default locally) and a React 19 + Vite single-page frontend. The frontend is a fully approved, generated UI (screens for chat, document viewing, document upload, user administration and audit log) that currently runs against seeded sample data rather than live backend calls. The backend currently implements only health checks, password and Entra ID SSO sign-in, document upload/listing with background indexing into chunks, and a minimal keyword-matched chat endpoint used by tests; most of its routes are typed stubs awaiting an approved architecture.
<!-- sdlc:auto:end overview -->

<!-- sdlc:auto:start prerequisites -->
- Node.js (for Vite 6 / React 19 tooling in frontend/package.json)
- npm
- Python 3.12 (matches backend/Dockerfile)
- pip
- PostgreSQL 16 (required for backend tests and for docker-compose's db service; SQLite is used by default for plain local runs)
- Redis 7 (docker-compose's redis-queue service, used by the rq/redis packages in requirements.txt)
- Docker and Docker Compose (optional, for running db/redis-queue via docker-compose.yml)
<!-- sdlc:auto:end prerequisites -->

<!-- sdlc:auto:start setup -->
1. Clone the repository.
2. Copy .env.example to .env and fill in any variables you need (e.g. ENTRA_TENANT_ID, ENTRA_CLIENT_ID, ENTRA_REDIRECT_URI for SSO; DATABASE_URL to point at PostgreSQL instead of the SQLite default; DOCUMENT_STORAGE_DIR for uploaded files; ALLOWED_ORIGINS for CORS; BOOTSTRAP_ADMIN_* and SMOKE_TEST_* for seeded test users).
3. cd backend
4. pip install -r requirements.txt
5. (optional) docker compose up -d db redis-queue   # from the repo root, if you want PostgreSQL/Redis instead of the SQLite default
6. uvicorn app.main:app --reload   # runs Alembic migrations and seeds initial users on startup
7. In a separate terminal: cd frontend
8. npm install
9. npm run dev
<!-- sdlc:auto:end setup -->

<!-- sdlc:auto:start run -->
| Name | Command | Description |
|---|---|---|
| backend dev server | `uvicorn app.main:app --reload` | Starts the FastAPI app (run from backend/); applies Alembic migrations and seeds users from env vars on startup. |
| frontend dev server | `npm run dev` | Starts the Vite dev server for the React SPA (run from frontend/). |
| frontend build | `npm run build` | Bundles the frontend with Vite; does not typecheck. |
| frontend preview | `npm run preview` | Serves the production build locally. |
| frontend typecheck | `npm run typecheck` | Runs tsc --noEmit over the frontend source. |
| generate API client | `npm run gen:api` | Exports the backend's OpenAPI schema (backend/scripts/export_openapi.py) and regenerates frontend/src/api/schema.ts from it. |
| docker compose services | `docker compose up -d` | Starts the PostgreSQL (db) and Redis (redis-queue) containers defined in docker-compose.yml. |
<!-- sdlc:auto:end run -->

<!-- sdlc:auto:start structure -->
| Path | Purpose |
|---|---|
| `.devcontainer` | VS Code devcontainer configuration for a consistent dev environment. |
| `.quorq` | Quorq platform metadata for this generated project (handoff.json, project-start.json). |
| `backend` | FastAPI service: app code, Alembic migrations, tests, scripts and sample document data. |
| `backend/app` | Application source: main.py entrypoint, models, schemas, routers, auth, database, services and background indexing. |
| `backend/alembic` | Alembic migration environment and versioned schema migrations; the authoritative source of the DB schema. |
| `backend/scripts` | Utility scripts: export_openapi.py (dumps the OpenAPI spec) and smoke.py. |
| `backend/tests` | Pytest unit and integration tests, split into tests/unit and tests/integration. |
| `backend/data` | Sample/seed uploaded documents (PDF, DOCX, TXT, MD) used by the document and indexing features. |
| `frontend` | React 19 + Vite single-page application: the approved, generated UI. |
| `frontend/src` | Frontend source: screens, reusable blocks, lib helpers, generated API client, and app entry/shell. |
| `frontend/e2e` | Playwright end-to-end test specs and support fixtures (e.g. admin.ts). |
| `docker-compose.yml` | Defines local PostgreSQL and Redis services for development. |
| `sonar-project.properties` | SonarQube static analysis configuration. |
<!-- sdlc:auto:end structure -->

<!-- sdlc:auto:start conventions -->
- Backend Pydantic models extend ApiModel (app/api_model.py) so all JSON request/response fields use camelCase.
- One FastAPI router per approved architecture component (auth, documents, chat); unimplemented routes return a typed StubResponse rather than erroring, keeping the OpenAPI spec complete.
- Database schema is managed solely through Alembic migrations in backend/alembic/versions; SQLAlchemy's create_all is never used to evolve the schema. Migrations run automatically on app startup (app/main.py's prepare_database).
- One SQLAlchemy model per entity in backend/app/models.py (User, Document, DocumentChunk, Conversation, UserSession).
- Authentication supports two paths: password login producing a JWT (app/auth.py) and Entra ID OIDC SSO producing an opaque, hashed session token (app/routers/auth.py); current_user accepts either.
- Role-based access control uses fixed role constants (ADMIN_ROLE, CONTENT_MANAGER_ROLE, STAFF_ROLE); e.g. only content managers may POST /documents.
- Document uploads are stored then indexed asynchronously via FastAPI BackgroundTasks (app/indexing.py), so upload requests never block on parsing; failed parses are marked 'failed' and excluded from chat answers.
- Frontend screens live one-per-file under src/screens/, built from the shared component/icon vocabulary in src/lib/ui.tsx and src/lib/icons.tsx, styled via brand tokens in src/lib/brand.ts and src/index.css.
- Frontend API types are generated, not hand-written: src/api/openapi.json and src/api/schema.ts are produced by `npm run gen:api` and excluded from lint/coverage/test scope.
- Both backend (pytest) and frontend (Vitest/Playwright) test runs write JUnit XML reports to a fixed reports/junit/ path for the platform's dashboard.
<!-- sdlc:auto:end conventions -->

<!-- sdlc:auto:start testing -->
| Name | Command | Description |
|---|---|---|
| backend unit/integration tests | `pytest` | Runs backend/tests (unit + integration); requires a PostgreSQL database per TESTING.md. Writes JUnit XML to reports/junit/pytest.xml. |
| backend lint | `ruff check .` | Lints the backend Python source (run from backend/). |
| backend format check | `ruff format .` | Formats backend Python source per ruff.toml. |
| frontend unit tests | `npm test` | Runs Vitest component tests under src/, with coverage reported as json-summary. |
| frontend lint | `npm run lint` | Runs ESLint over the frontend; used as a gate during development. |
| frontend e2e install | `npm run test:e2e:install` | Installs the Chromium browser needed by Playwright. |
| frontend e2e tests | `npm run test:e2e` | Runs Playwright specs in frontend/e2e; without E2E_BASE_URL it boots the backend (uvicorn, port 8000) and the built frontend (preview, port 4173) itself. |
<!-- sdlc:auto:end testing -->

<!-- sdlc:auto:start troubleshooting -->
| Problem | Solution |
|---|---|
| `uvicorn app.main:app --reload` fails with a database/connection error. | By default DATABASE_URL points at a local SQLite file (sqlite:///./app.db), which needs no server. If you set DATABASE_URL to PostgreSQL, make sure that database is reachable (e.g. via `docker compose up -d db`) before starting the app. |
| pytest fails or is skipped because the backend tests need PostgreSQL. | Start PostgreSQL (e.g. `docker compose up -d db`) and set DATABASE_URL to point at it before running `pytest`; see TESTING.md. |
| Frontend calls to the backend are blocked by the browser with a CORS error. | Set ALLOWED_ORIGINS in the backend's .env to include the frontend's origin (defaults to http://localhost:5173 for `npm run dev` if unset). |
| GET /auth/login / /auth/callback SSO flow doesn't reach a real identity provider, or /auth/callback rejects the code. | This environment has no live Entra ID tenant; only a fixed set of known authorization codes in backend/app/routers/auth.py are accepted. Set ENTRA_TENANT_ID, ENTRA_CLIENT_ID and ENTRA_REDIRECT_URI in .env to point at a real tenant for genuine SSO. |
| POST /documents returns an unsupported-format error. | Only PDF, .docx, .txt and .md files are supported (app/services.py's document_format); convert or rename the file to one of these formats. |
| `npm run build` succeeds but the app has type errors. | `npm run build` does not typecheck; run `npm run typecheck` (tsc --noEmit) separately to catch issues before shipping. |
| Backend container/app can't find alembic.ini or migrations at startup. | Ensure alembic.ini and the alembic/ directory sit beside backend/app (as copied by backend/Dockerfile); app/main.py raises explicitly if alembic.ini is missing. |
<!-- sdlc:auto:end troubleshooting -->
