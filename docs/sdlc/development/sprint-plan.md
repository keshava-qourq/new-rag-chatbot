# Sprint Plan

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start sprints -->
## Sprint 1: Sprint 1

EPIC-001 Conversational RAG Question & Answer

Capacity: 30 points · Committed: 24

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-009 | Story | Sign in via organisation SSO | 8 | integration-agent | — |
| ↳ US-009-T1 | Task | Implement OIDC login/callback/logout endpoints | — | integration-agent | — |
| ↳ US-009-T2 | Task | Add users and sessions schema | — | backend-agent | — |
| ↳ US-009-T3 | Task | Build frontend sign-in flow | — | frontend-agent | — |
| US-006 | Story | Upload documents into the corpus | 8 | backend-agent | US-009 |
| ↳ US-006-T1 | Task | Implement document upload endpoint | — | backend-agent | — |
| ↳ US-006-T2 | Task | Queue indexing job on upload | — | backend-agent | — |
| ↳ US-006-T3 | Task | Build document upload UI | — | frontend-agent | — |
| US-007 | Story | Automatic indexing of uploads | 8 | backend-agent | US-006 |
| ↳ US-007-T1 | Task | Implement document parsers | — | backend-agent | — |
| ↳ US-007-T2 | Task | Implement chunking and embedding pipeline | — | backend-agent | — |
| ↳ US-007-T3 | Task | Track and expose indexing status | — | backend-agent | — |

## Sprint 2: Sprint 2

EPIC-001 Conversational RAG Question & Answer

Capacity: 30 points · Committed: 24

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-001 | Story | Ask a natural-language question in chat | 8 | backend-agent | US-009, US-007 |
| ↳ US-001-T1 | Task | Implement message retrieval+generation pipeline | — | backend-agent | — |
| ↳ US-001-T2 | Task | Wire pgvector similarity search | — | backend-agent | — |
| ↳ US-001-T3 | Task | Build chat UI with streaming and in-progress indicator | — | frontend-agent | — |
| US-002 | Story | Answers grounded strictly in indexed documents | 3 | backend-agent | US-001 |
| US-004 | Story | Honest no-relevant-document response | 3 | backend-agent | US-001 |
| US-003 | Story | Source citations and links | 5 | frontend-agent | US-001 |
| US-005 | Story | Saved per-user conversation history | 5 | frontend-agent | US-001, US-009 |

## Sprint 3: Sprint 3

EPIC-003 Access Control & Single Sign-On + EPIC-002 Document Management & Indexing + EPIC-004 Audit, Compliance & Data Residency

Capacity: 30 points · Committed: 28

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-011 | Story | Assign roles to users | 5 | backend-agent | US-009 |
| US-012 | Story | Assign documents to roles/teams | 5 | backend-agent | US-006, US-011 |
| US-013 | Story | Permission-aware retrieval | 8 | backend-agent | US-001, US-012 |
| ↳ US-013-T1 | Task | Add entitlement filter to retrieval query | — | backend-agent | — |
| ↳ US-013-T2 | Task | Enforce entitlement check on chat endpoint | — | backend-agent | — |
| ↳ US-013-T3 | Task | Add cross-user entitlement isolation tests | — | qa-agent | — |
| US-008 | Story | View, replace and delete documents | 5 | backend-agent | US-006, US-007, US-011 |
| US-014 | Story | Audit log of queries, answers and document access | 5 | backend-agent | US-001, US-013 |

## Sprint 4: Sprint 4

Non-functional requirements and validation

Capacity: 30 points · Committed: 16

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-010 | Story | Session expiry and sign-out end access | 5 | backend-agent | US-009 |
| US-015 | Story | North American data residency | 3 | devops-agent | — |
| US-017 | Story | Use the chatbot on a mobile browser | 5 | frontend-agent | US-001 |
| US-016 | Story | Scope boundary enforcement | 3 | backend-agent | US-001 |

## Unscheduled

_Nothing unscheduled._
<!-- sdlc:auto:end sprints -->
