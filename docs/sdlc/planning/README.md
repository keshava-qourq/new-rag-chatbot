# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Conversational chat where staff and field crews ask natural-language questions and get answers grounded strictly in the indexed document corpus, with citations and an honest no-answer fallback.

Assumption: answer generation uses a hosted LLM (e.g. Azure OpenAI, US region) with US data-residency and no-training/no-retention guarantee; document and query content is sent to the provider at query time, requiring an API key placeholder <your-llm-api-key>. A self-hosted/on-prem model was not required.

**Related:** US-001, US-002, US-003, US-004, US-005

### EPIC-002 · approved · source: planning:EPIC-002

Admins/content managers upload PDF/Word/text/Markdown documents, which are stored and automatically indexed into a vector store; documents can be viewed, replaced and deleted.

Assumption: files stored in Amazon S3 in a North American region; document content sent to the embedding provider (OpenAI embeddings) at index time; re-indexing happens automatically on upload or replace. No integration with external document stores (SharePoint/Drive/file shares) is in scope for this version.

**Related:** US-006, US-007, US-008

### EPIC-003 · approved · source: planning:EPIC-003

Authentication via organisation SSO (SAML/OIDC) with roles mapped from the identity provider or assigned manually; documents are tagged to roles/teams and retrieval is permission-aware.

Admins manage roles and user-to-role assignments. Sign-in and session security are stated as checkable outcomes.

**Related:** US-009, US-010, US-011, US-012, US-013

### EPIC-004 · approved · source: planning:EPIC-004

An audit log of queries, answers, and document-access events for security/compliance review, designed to North American critical-infrastructure security expectations (NERC CIP).

Assumptions to surface: all data (documents, embeddings, chat history, audit logs, S3 storage) hosted in a North American region; the LLM/embedding provider offers US data residency with a no-training/no-retention guarantee, and document/query content is sent to that provider at index/query time; passwords (where any local credential exists) stored hashed. This tool does not integrate with SCADA/operational systems, does not handle customer/meter/billing data, and performs no outage-management actions.

**Related:** US-014, US-015, US-016

### EPIC-005 · approved · source: planning:EPIC-005

Delivered as a responsive web app usable on phone, tablet and desktop browsers while online; field crews use it via mobile browser with assumed connectivity.

Out of scope for this version: offline/no-connectivity use and any native iOS/Android app.

**Related:** US-017

### SPRINT-1 · draft · source: plan:Sprint 1

Sprint 1 goal: EPIC-001 Conversational RAG Question & Answer. Capacity 30.

Plan v1 (status: generated, not marked approved). Sprint 1 and Sprint 2 share the identical goal "EPIC-001 Conversational RAG Question & Answer" with capacity 30 each; the plan input does not indicate which specific EPIC-001 stories/tasks (US-001 Ask a question, US-001-T1..T3; US-002 Grounded answers; US-003 Citations; US-004 Honest no-answer; US-005 Conversation history) are split between the two sprints. Recorded here against both sprints pending human clarification of the split.

**Related:** EPIC-001, US-001, US-002, US-003, US-004, US-005

### SPRINT-2 · draft · source: plan:Sprint 2

Sprint 2 goal: EPIC-001 Conversational RAG Question & Answer (same stated goal as Sprint 1). Capacity 30.

As with Sprint 1, the plan input gives this sprint the same goal text as Sprint 1 without a distinguishing breakdown of which EPIC-001 stories/tasks fall in Sprint 1 versus Sprint 2. Flagging this ambiguity rather than guessing an assignment.

**Related:** EPIC-001, US-001, US-002, US-003, US-004, US-005

### SPRINT-3 · draft · source: plan:Sprint 3

Sprint 3 goal: EPIC-003 Access Control & SSO + EPIC-002 Document Management & Indexing + EPIC-004 Audit, Compliance & Data Residency. Capacity 30.

Covers access-control/SSO stories (US-009, US-011, US-012, US-013, US-010), document management stories (US-006, US-007, US-008), and audit/compliance/scope stories (US-014, US-016) by epic match; the plan does not explicitly nest items under sprint headers, so this grouping is inferred from the stated sprint goal and should be confirmed.

**Related:** EPIC-003, EPIC-002, EPIC-004, US-009, US-011, US-012, US-013, US-006, US-007, US-008, US-014, US-010, US-016

### SPRINT-4 · draft · source: plan:Sprint 4

Sprint 4 goal: Non-functional requirements and validation. Capacity 30.

No epic is named as the goal; by item-role match the plan includes US-015 (North American data residency, devops-agent) and US-017 (mobile browser use, frontend-agent). No other items in the flat item list are clearly tied to this sprint by the input.

**Related:** US-015, US-017
<!-- sdlc:auto:end narrative -->
