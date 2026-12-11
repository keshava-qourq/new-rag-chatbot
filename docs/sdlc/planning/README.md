# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Conversational chat interface for Q&A grounded strictly in the indexed document corpus, with citations and an honest no-answer response.

Assumption: answer generation uses a hosted LLM (e.g. Azure OpenAI, US region) with a US data-residency and no-training/no-retention guarantee; document and query content is sent to the provider at query time via an API key placeholder <your-llm-api-key>. Self-hosted/on-prem model was not required.

**Related:** US-001, US-002, US-003, US-004, US-005

### EPIC-002 · approved · source: planning:EPIC-002

Admins/content managers upload documents (PDF, Word, text, Markdown) which are stored and automatically indexed; documents can be viewed, replaced and deleted.

Assumption: files stored in Amazon S3 in a North American region; document content sent to the embedding provider (OpenAI embeddings) at index time; re-indexing is automatic on upload/replace. No integration with external document stores (SharePoint/Drive/file shares) is in scope for this version.

**Related:** US-006, US-007, US-008

### EPIC-003 · approved · source: planning:EPIC-003

Authentication via organisation SSO (SAML/OIDC), roles mapped from the identity provider or assigned manually, and permission-aware document retrieval by role/team.

Admins manage roles and user-to-role assignments; documents are assigned to roles/teams via tags or groups; sign-in and session security are stated as checkable outcomes.

**Related:** US-009, US-010, US-011, US-012, US-013

### EPIC-004 · approved · source: planning:EPIC-004

Audit log of queries, answers and document-access events for security/compliance review, designed to North American critical-infrastructure security expectations (NERC CIP).

Assumptions to surface: all data (documents, embeddings, chat history, audit logs, S3 storage) hosted in a North American region; LLM/embedding provider offers US data residency and no-training/no-retention guarantee, with document/query content sent to that provider at index/query time; passwords (where any local credential exists) stored hashed. This tool does not integrate with SCADA/operational systems, does not handle customer/meter/billing data, and performs no outage-management actions.

**Related:** US-014, US-015, US-016

### EPIC-005 · approved · source: planning:EPIC-005

Delivered as a responsive web application usable on phone, tablet and desktop browsers while online, for field crews and office staff alike.

Out of scope for this version: offline/no-connectivity use and any native iOS/Android app. Field crews use it via a mobile browser with assumed connectivity.

**Related:** US-017
<!-- sdlc:auto:end narrative -->
