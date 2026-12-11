# Developer Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start status -->
_Up to date._
<!-- sdlc:auto:end status -->

<!-- sdlc:auto:start source -->
Generated from commit `394fae8` · model `claude-sonnet-5`
<!-- sdlc:auto:end source -->

<!-- sdlc:auto:start overview -->
NEW RAG CHATBOT is a Quorq-generated two-part application: a Vite + React 19 single-page frontend that implements an approved, reviewed UI running on seeded sample data, and a FastAPI 0.115 backend that currently only has its health check, a login/me auth flow, and typed stub routes scaffolded from the approved API spec (no business logic implemented yet). The backend persists via SQLAlchemy models migrated with Alembic, defaulting to a local SQLite file but designed to run against PostgreSQL 16 (the approved database) through a DATABASE_URL env var; a docker-compose file also provisions Postgres and Redis for local development. The frontend talks to the backend through a generated openapi-fetch client and stores a bearer session token in localStorage after login.
<!-- sdlc:auto:end overview -->

<!-- sdlc:auto:start prerequisites -->
- Node.js (for the frontend Vite/React/TypeScript toolchain)
- Python 3.12 (matches backend/Dockerfile)
- pip
- Docker and Docker Compose (optional, to run PostgreSQL and Redis via docker-compose.yml)
<!-- sdlc:auto:end prerequisites -->

<!-- sdlc:auto:start setup -->
1. Clone the repository.
2. Copy .env.example to .env and fill in the required values.
3. (Optional) Run `docker compose up -d` from the repo root to start PostgreSQL and Redis defined in docker-compose.yml.
4. Backend: `cd backend && pip install -r requirements.txt`
5. Backend: set DATABASE_URL if not using the SQLite default (sqlite:///./app.db), then start the API: `uvicorn app.main:app --reload` (it runs Alembic migrations and seeds initial users on startup).
6. Frontend: `cd frontend && npm install`
7. Frontend: `npm run dev` to start the Vite dev server against the backend (defaults to http://localhost:8000 via VITE_API_BASE_URL).
<!-- sdlc:auto:end setup -->

<!-- sdlc:auto:start run -->
| Name | Command | Description |
|---|---|---|
| backend dev server | `uvicorn app.main:app --reload` | Runs the FastAPI app (from backend/), applying Alembic migrations and seeding users on startup. |
| frontend dev server | `npm run dev` | Starts the Vite dev server for the React SPA (from frontend/). |
| frontend build | `npm run build` | Bundles the app with Vite; does not typecheck. |
| frontend preview | `npm run preview` | Serves the production build locally. |
| generate API client | `npm run gen:api` | Exports the backend's OpenAPI schema and regenerates frontend/src/api/schema.ts via openapi-typescript. |
<!-- sdlc:auto:end run -->

<!-- sdlc:auto:start structure -->
| Path | Purpose |
|---|---|
| `.devcontainer` | Dev container configuration for a consistent development environment. |
| `backend` | FastAPI service: app code, Alembic migrations, tests, and scripts. |
| `backend/app` | Application package: entrypoint (main.py), auth, database engine/session, SQLAlchemy models, Pydantic schemas, ApiModel base, seed data, services, and routers. |
| `backend/alembic` | Alembic migration environment and versioned migration scripts for the database schema. |
| `backend/tests` | Unit and integration tests (pytest), including auth and health check tests. |
| `backend/scripts` | Utility scripts: exporting the OpenAPI spec and a smoke test. |
| `frontend` | Vite + React SPA: source, API client, end-to-end tests, and build/tooling config. |
| `frontend/src` | Application source: blocks (reusable UI), api client/schema, lib utilities, styles, and entrypoint. |
| `frontend/e2e` | Playwright end-to-end acceptance tests and support helpers. |
| `docker-compose.yml` | Local PostgreSQL and Redis services for development. |
| `.quorq` | Platform metadata/handoff file for the Quorq AI SDLC tooling. |
<!-- sdlc:auto:end structure -->

<!-- sdlc:auto:start conventions -->
- Backend Pydantic models extend a shared ApiModel base (app/api_model.py) so all JSON fields are camelCase at the API boundary.
- One SQLAlchemy model class per entity in the approved data model (app/models.py), paired with Create/Read Pydantic schemas (app/schemas.py).
- One FastAPI router per architecture component that owns endpoints (backend/app/routers/), included into the app in main.py.
- Unimplemented routes return a typed StubResponse placeholder rather than failing, keeping the service startable and its OpenAPI spec complete before handlers are written.
- Database schema changes go through Alembic migrations only; the app never uses create_all, and runs `alembic upgrade head` automatically at startup.
- Frontend screens are generated against a fixed component/icon vocabulary (src/lib/ui.tsx, src/lib/icons.tsx) and call the backend exclusively through the generated openapi-fetch client (src/api/client.ts), never raw fetch.
- Session auth uses a bearer token returned by /auth/login, stored in localStorage and attached to subsequent API calls ahead of any shared project bearer.
- Frontend and backend each have their own lint/format/test tooling (ESLint+Prettier vs. ruff) kept green as development gates.
<!-- sdlc:auto:end conventions -->

<!-- sdlc:auto:start testing -->
| Name | Command | Description |
|---|---|---|
| backend tests | `pytest` | Runs backend unit/integration tests; requires PostgreSQL (see TESTING.md) and writes a JUnit report to backend/reports/junit/pytest.xml. |
| backend lint | `ruff check .` | Lints the backend Python code. |
| backend format | `ruff format .` | Formats the backend Python code. |
| frontend unit tests | `npm test` | Runs Vitest component tests with coverage and a JUnit report. |
| frontend lint | `npm run lint` | Runs ESLint over the frontend app; used as a development gate. |
| frontend typecheck | `npm run typecheck` | Runs `tsc --noEmit`; not run by `npm run build`, so worth running separately. |
| frontend e2e | `npm run test:e2e` | Runs Playwright acceptance tests from frontend/e2e; boots backend and frontend locally unless E2E_BASE_URL is set. |
| install e2e browser | `npm run test:e2e:install` | Installs the Chromium browser Playwright needs. |
<!-- sdlc:auto:end testing -->

<!-- sdlc:auto:start troubleshooting -->
| Problem | Solution |
|---|---|
| `pytest` fails to connect to a database | Backend tests require PostgreSQL rather than the SQLite default; configure it per TESTING.md before running pytest. |
| Frontend calls to the backend are blocked by the browser (CORS) | Set the ALLOWED_ORIGINS env var on the backend to include the frontend's origin; it defaults to the Vite dev server origins only. |
| Backend fails to start with an error about alembic.ini being missing | Ensure alembic.ini and the alembic/ directory stay alongside app/ (both are copied into the Docker image); don't remove them when restructuring. |
| `npm run build` succeeds but the app has type errors | Build does not typecheck; run `npm run typecheck` separately and fix reported issues before relying on the build. |
| Frontend can't reach the API | Set VITE_API_BASE_URL (used in src/lib/api.ts) to the backend's URL; it falls back to http://localhost:8000. |
<!-- sdlc:auto:end troubleshooting -->
