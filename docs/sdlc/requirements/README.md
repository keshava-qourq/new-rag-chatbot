# Product Requirements

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Summary

### REQ-TECH-001 · approved · source: requirements:technology_stack

Product owner approved an exact technology stack: FastAPI backend, AWS cloud, PostgreSQL 16 (with pgvector), and React 19 frontend. Design must use exactly these, no substitutions.

- Backend: FastAPI 0.115 -- hosts the RAG orchestration (chunking PDFs/Word docs, calling the embedding model, filtering retrieval by role entitlements, calling the LLM) in Python, serving the React chat UI; async design handles hundreds-to-low-thousands of concurrent staff.
- Cloud: AWS -- mature US/Canada regions let all data (documents, embeddings, chat history, audit logs) be pinned to North America for residency and NERC-CIP expectations, with account controls, logging and network isolation; hosts PostgreSQL, S3 and the app together.
- Database: PostgreSQL 16 -- single database holds users, roles, role assignments, document metadata/tags, per-user conversation history and the NERC-CIP audit log; with pgvector it also stores embeddings so access rules and the search index live together, enabling permission-aware retrieval in one query.
- Frontend: React 19 -- builds the responsive chat interface (streaming answers, scrollback of saved conversations, clickable citations) usable on phone, tablet and desktop; large hiring pool supports long-term maintenance.

### REQ-SVC-001 · approved · source: requirements:services

Approved runtime services: pgvector, Azure OpenAI, OpenAI embeddings, Amazon S3, Redis queue, and Microsoft Entra ID for SSO. Required env/API keys enumerated.

- Vector store: pgvector (in PostgreSQL), known -- embeddings stored alongside permission data so retrieval filters by role in one query.
- AI provider: Azure OpenAI, SaaS (env AZURE_OPENAI_API_KEY, AZURE_OPENAI_ENDPOINT, OPENAI_API_VERSION) -- generates grounded answers; US region with no-training/no-retention commitment.
- Embeddings: OpenAI embeddings, SaaS (env OPENAI_API_KEY) -- turns documents into vectors; deployed within same Azure OpenAI US resource to stay under one no-training, US-resident agreement.
- File storage: Amazon S3, SaaS (env AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION, S3_BUCKET) -- stores original uploaded files in a US/Canada bucket for citations and residency.
- Queue: Redis, container redis:7-alpine -- runs document parsing/re-indexing in background so uploads don't block chat.
- Auth: Microsoft Entra ID (Azure AD), custom (env OIDC_CLIENT_ID, OIDC_CLIENT_SECRET, OIDC_ISSUER_URL) -- staff SSO (SAML/OIDC), maps roles/teams for permission-aware retrieval and audit trail.
All API keys needed: AWS_ACCESS_KEY_ID, AWS_REGION, AWS_SECRET_ACCESS_KEY, AZURE_OPENAI_API_KEY, AZURE_OPENAI_ENDPOINT, OIDC_CLIENT_ID, OIDC_CLIENT_SECRET, OIDC_ISSUER_URL, OPENAI_API_KEY, OPENAI_API_VERSION, REDIS_URL, S3_BUCKET (store actual values only as secrets, never in documentation, e.g. <azure-openai-api-key>, <s3-bucket-name>).

### REQ-SCOPE-001 · approved · source: requirements:scope

Delivery scope is lightweight: a document Q&A chatbot with upload/indexing, citations, and permission-aware retrieval. Offline use and native mobile apps are explicitly out of scope.

In scope: conversational chat interface for natural-language questions; answers grounded strictly in indexed documents; source citations/links; honest 'no relevant document found' response; document upload by content managers; automatic indexing into vector store; document management (view, replace, delete); per-user saved/revisitable conversation history; staff SSO; Azure OpenAI for answer generation; OpenAI embeddings for indexing/retrieval; Amazon S3 for file storage; PDF, Word, plain text and Markdown upload support.
Out of scope: offline/no-connectivity use at remote sites; native mobile app (iOS/Android).

### REQ-FEAT-001 · approved · source: requirements:functional:Sign-in & access

Staff authenticate via organisation SSO; no content is reachable without signing in; sessions end on expiry, sign-out, or account deactivation.

- Sign in with organisation SSO (SAML/OIDC) using existing corporate identity; valid identity is authenticated and granted access.
- Sign-in required for every page: unauthenticated users are redirected to sign in before reaching any chat or document page.
- Sessions end on expiry, sign-out or deactivation: expired or signed-out sessions require re-authentication; deactivating an account ends all existing sessions for that user immediately.

**Related:** REQ-FEAT-005

### REQ-FEAT-002 · approved · source: requirements:functional:Asking questions

Users ask natural-language questions and get answers grounded only in documents they're entitled to see, with citations, and an honest no-answer response when nothing relevant is found.

- Ask a question in chat: signed-in user submits a question, receives an answer drawn from entitled documents; in-progress indicator shown while generating.
- Answers grounded in documents only: answers derived only from retrieved passages of indexed documents the user may see; no facts introduced beyond retrieved content.
- Source citations and links: each answer lists the source document(s) as links/references; selecting a citation opens the source document if the user is entitled.
- Honest no-answer response: when no entitled document is relevant, bot states it could not find relevant information rather than inventing an answer.

**Related:** REQ-FEAT-005

### REQ-FEAT-003 · approved · source: requirements:functional:Conversation history

Each user's conversations are saved and can be reopened later, visible only to that user.

- Saved personal conversation history: conversations saved and reopenable, showing past questions, answers and citations.
- A user sees only their own conversations in their history; no other user's conversations are visible.

### REQ-FEAT-004 · approved · source: requirements:functional:Managing documents

Content managers upload, view, replace and delete documents in PDF/Word/text/Markdown; uploads are auto-indexed with visible status; non-content-managers cannot modify the corpus.

- Upload documents into the corpus: authorised content manager uploads PDF, Word, plain text or Markdown; file is stored, queued for indexing, and appears in the document list; unsupported formats are rejected with a message naming supported formats.
- Automatic indexing with status: uploads are indexed automatically without a manual step and become answerable once indexing completes; document list shows status (processing, indexed, failed).
- View, replace and delete documents: content manager can view, replace (supersedes and re-indexes) and delete (removes from storage, no longer used in future answers) documents; users without content-management rights cannot upload, replace or delete documents.

### REQ-FEAT-005 · approved · source: requirements:functional:Roles & permissions

Roles come from the identity provider's claims (with manual admin fallback); documents are tagged to roles/teams; retrieval and answers strictly respect each user's entitlements.

- Assign roles to users: roles applied from identity provider's role/group claims at sign-in; admin can manually assign a role when the identity provider supplies none usable.
- Assign documents to roles or teams: admin assigns each document to one or more roles/teams via tags or groups so only matching entitled users may access/receive answers from it.
- Permission-aware retrieval: documents restricted to roles a user lacks are excluded from retrieval and never appear in that user's answers or citations; two users with different entitlements asking the same question get answers drawn only from documents each is entitled to see.

**Related:** REQ-FEAT-004

### REQ-FEAT-006 · approved · source: requirements:functional:Audit & compliance

Every Q&A interaction is logged for audit review, and the tool is explicitly scoped away from any operational (SCADA/meter/billing/outage) functions.

- Audit log of activity: every question-and-answer interaction creates an audit record (who asked, query, answer, documents accessed, timestamp); authorised reviewers can review records; ordinary users cannot edit them.
- Keep the tool within scope: system only answers from documents, performs no SCADA or operational actions, handles no customer/meter/billing data, and carries out no outage-management actions.

### NFR-001 · approved · source: requirements:NFR-001

[performance] Document parsing, indexing and re-indexing run in the background on upload or replace, so large-manual indexing never freezes chat requests.

Target: indexing never blocks or slows a concurrent chat request for field crew or staff.

**Related:** REQ-FEAT-004

### NFR-002 · approved · source: requirements:NFR-002

[scalability] System must comfortably support a single utility's workforce and a modest document corpus, not high-volume or public load.

Target: hundreds to low thousands of internal users; thousands of documents. Note: this is a lighter scale than typical high-volume utility time-series/metering workloads flagged for the domain -- confirm this target reflects the intended user base.

### NFR-003 · approved · source: requirements:NFR-003

[security] Sessions expire at configured expiry; sign-out or account deactivation immediately ends sessions, requiring re-authentication.

Critical-infrastructure security rules (NERC CIP / IEC 62443): hardened access and session controls. Aligns with segregation/hardened-access expectations for critical-infrastructure-adjacent systems -- for human confirmation, not legal advice.

**Related:** REQ-FEAT-001

### NFR-004 · approved · source: requirements:NFR-004

[security] Any local credential, where it exists, is stored only in hashed form, never in plain text.

Critical-infrastructure security rules: hardened credential storage. Applies if any local (non-SSO) credential is ever introduced; current design relies on Entra ID SSO.

### NFR-005 · approved · source: requirements:NFR-005

[privacy] Each user can see only their own saved conversations; no cross-user visibility of conversation history.

Data-protection law for data that can reveal behaviour (analogous to consumption-data sensitivity) -- confirm whether conversation content itself is treated as sensitive personal data under applicable law.

**Related:** REQ-FEAT-003

### NFR-006 · approved · source: requirements:NFR-006

[compliance] Audit records of queries, answers and document-access events are tamper-resistant: not editable by ordinary users, reviewable only by authorised reviewers.

NERC CIP: audit controls. Explicitly stated by the input as in keeping with North American critical-infrastructure security expectations (NERC CIP) -- for human compliance confirmation, not legal advice.

**Related:** REQ-FEAT-006

### NFR-007 · approved · source: requirements:NFR-007

[compliance] All data (documents, embeddings, chat history, audit logs) must be hosted in a North American region; LLM/embedding provider must offer US data residency with no-training/no-retention guarantee.

NERC CIP / data-protection law: data residency and critical-infrastructure data handling. Driven architecture choice of AWS North American regions and Azure OpenAI US region -- for human compliance confirmation, not legal advice.

**Related:** REQ-TECH-001, REQ-SVC-001

### NFR-008 · approved · source: requirements:NFR-008

[privacy] (Accepted risk) Document and query content is sent to the external hosted LLM/embedding provider at index and query time, relying on the provider's US residency and no-training/no-retention guarantee rather than self-hosting.

Data-protection law for sensitive content sent to a third party: accepted risk, explicitly flagged by the input as a known trade-off rather than a self-hosted/on-prem model -- for human compliance confirmation, not legal advice.

**Related:** NFR-007

### NFR-009 · approved · source: requirements:NFR-009

[usability] Web interface must be readable and usable on phone, tablet and desktop browsers, with layout adapting per screen size.

Supports field crews (mobile) and office staff (desktop) asking questions and viewing answers/citations on any device.

### NFR-010 · approved · source: requirements:NFR-010

[availability] (Accepted risk) Offline or no-connectivity use is out of scope; the application is not expected to function without connectivity.

High availability and tested incident response is a typical NFR for this domain, but this requirement explicitly accepts online-only operation and defers offline/no-connectivity support -- confirm this trade-off against field-connectivity realities.
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start summary -->
**Requirements version:** v1  
**Delivery scope:** lightweight  
**Approved:** 2026-12-11

**Capabilities in scope:** Conversational chat interface for natural-language questions, Answers grounded strictly in the indexed documents, Source citations and links back to originating documents, Honest 'no relevant document found' response instead of invented answers, Document upload by content managers, Automatic indexing of uploads into the vector store, Document management (view, replace, delete), Per-user saved and revisitable conversation history, Staff single sign-on, Azure OpenAI models for answer generation, OpenAI embeddings for document indexing and retrieval, Amazon S3 for uploaded document file storage, PDF, Word, plain text and Markdown upload support

**Approved technology stack:**

| Layer | Choice | Rationale |
|---|---|---|
| backend | FastAPI | The heart of this product is retrieval-augmented generation: chunking uploaded PDFs/Word docs, calling an embedding model, filtering retrieval by each user's role entitlements, and calling the LLM. That orchestration lives in the Python ecosystem, which has the richest, best-maintained libraries for document parsing and LLM/vector work. FastAPI lets your team build that in Python while serving a fast, well-documented API to the React chat UI, and its async design comfortably handles hundreds-to-low-thousands of staff asking questions. |
| cloud | AWS | AWS has mature US and Canadian regions that let you pin all data — documents, embeddings, chat history and audit logs — in North America to meet your residency and NERC-CIP expectations, with the account controls, logging and network isolation such an audit will expect. It hosts the PostgreSQL database, the S3 document store and the application together in one governed environment. |
| database | PostgreSQL | One database can hold everything this product must keep auditable and permission-aware in a single North American region: users, roles, user-to-role assignments, document metadata and tags, saved per-user conversation history, and the NERC-CIP audit log of queries, answers and document access. Crucially, with the pgvector extension it can also store the document embeddings, so your access rules and your search index live in the same place and permission-aware retrieval can be enforced with one query rather than reconciled across two systems. |
| frontend | React | Your product is a conversational chat app that must feel equally natural on a field crew member's phone, a tablet in a truck and an office desktop. React is built for exactly this kind of interactive, responsive single-page interface — streaming answers token-by-token, keeping scrollback of saved conversations, and showing clickable citations back to source documents. Its large hiring pool also means the utility's IT team can maintain it long after launch. |
<!-- sdlc:auto:end summary -->

<!-- sdlc:auto:start epics -->
## EPIC-001: Conversational RAG Question & Answer

A conversational chat interface where internal staff and field crews ask natural-language questions and receive answers grounded strictly in the indexed internal document corpus. Answers include citations/links back to source documents. When no relevant document is found, the bot says so rather than inventing an answer. Assumption: answer generation uses a hosted LLM (e.g. Azure OpenAI in a US region) with a US data-residency and no-training/no-retention guarantee; document and query content is sent to the provider at query time, and the provider requires an API key (placeholder <your-llm-api-key>). A self-hosted/on-prem model was not required.

### US-001: Ask a natural-language question in chat

**Priority:** critical

> As a internal staff member, I want to type a natural-language question into a conversational chat interface and receive an answer, so that I can quickly find information held in internal documents without searching manually.

| ID | Given | When | Then |
|---|---|---|---|
| AC-001 | I am a signed-in user on the chat screen | I enter a natural-language question and submit it | the system retrieves relevant content from documents I am entitled to see and returns an answer in the conversation thread |
| AC-002 | the system is generating an answer | the response has not yet completed | a visible in-progress indicator is shown until the answer is returned |

### US-002: Answers grounded strictly in indexed documents

**Priority:** critical

> As a internal staff member, I want answers to be based only on the indexed internal document corpus, so that I can trust the response reflects our official documents and not invented content.

| ID | Given | When | Then |
|---|---|---|---|
| AC-003 | relevant content exists in documents I am entitled to see | I ask a question | the answer is derived only from retrieved passages of those documents and does not introduce facts absent from the retrieved content |

### US-003: Source citations and links

**Priority:** high

> As a internal staff member, I want each answer to show citations linking back to the originating documents, so that I can verify the answer against the source document.

| ID | Given | When | Then |
|---|---|---|---|
| AC-004 | an answer has been generated from one or more documents | the answer is displayed | it lists the source document(s) used, each as a link or reference that lets me open or locate the originating document |
| AC-005 | a cited source document | I select its citation | I am taken to the source document (or its viewable location) provided I am entitled to access it |

### US-004: Honest no-relevant-document response

**Priority:** critical

> As a internal staff member, I want the bot to tell me when it cannot find a relevant document, so that I am not misled by an invented or ungrounded answer.

| ID | Given | When | Then |
|---|---|---|---|
| AC-006 | no document I am entitled to see contains content relevant to my question | I submit the question | the bot responds that it could not find relevant information in the available documents instead of fabricating an answer |

### US-005: Saved per-user conversation history

**Priority:** high

> As a internal staff member, I want my conversations to be saved and revisitable later, so that I can return to earlier questions and answers.

| ID | Given | When | Then |
|---|---|---|---|
| AC-007 | I have had previous conversations in the chat | I open my conversation history | I see a list of my past conversations and can open any one to view its questions, answers and citations |
| AC-008 | another user's conversations exist | I view my conversation history | I see only my own conversations and not those of any other user |

## EPIC-002: Document Management & Indexing

Admins/content managers upload internal documents (PDF, Word, plain text, Markdown) which are stored and automatically indexed into a vector store for retrieval. They can view, replace and delete documents. Assumption: uploaded files are stored in Amazon S3 in a North American region; document content is sent to the embedding provider (OpenAI embeddings) at index time; re-indexing happens automatically on upload or replace. No integration with external document stores (SharePoint/Drive/file shares) is in scope for this version.

### US-006: Upload documents into the corpus

**Priority:** critical

> As a content manager, I want to upload internal documents in PDF, Word, plain text or Markdown format, so that staff can get answers grounded in those documents.

| ID | Given | When | Then |
|---|---|---|---|
| AC-009 | I am an authorised content manager | I upload a file in PDF, Word, plain text or Markdown format | the file is stored and queued for indexing and appears in the document list |
| AC-010 | I attempt to upload a file in an unsupported format | I submit the upload | the system rejects it and tells me which formats are supported |

### US-007: Automatic indexing of uploads

**Priority:** critical

> As a content manager, I want uploaded documents to be indexed automatically into the vector store, so that their content becomes answerable without a manual indexing step.

| ID | Given | When | Then |
|---|---|---|---|
| AC-011 | I have uploaded a supported document | indexing completes | the document's content is retrievable in answers and its status shows as indexed |
| AC-012 | a document is still being indexed or indexing failed | I view the document list | its current indexing status (e.g. processing, indexed, failed) is shown |

### US-008: View, replace and delete documents

**Priority:** high

> As a content manager, I want to view, replace and delete documents in the corpus, so that I can keep the knowledge base accurate and current.

| ID | Given | When | Then |
|---|---|---|---|
| AC-013 | a document exists in the corpus | I replace it with a new version | the old content is superseded and the new version is automatically re-indexed |
| AC-014 | a document exists in the corpus | I delete it | it is removed from storage and its content is no longer used in any future answers |
| AC-015 | I am a non-admin user without content-management rights | I attempt to upload, replace or delete a document | the action is not available to me |

## EPIC-003: Access Control & Single Sign-On

Authentication via the organisation's SSO (SAML/OIDC), with roles mapped from the identity provider where available and otherwise assigned manually by admins. Access is restricted by role/team: documents are assigned to roles/teams (via tags or groups) and retrieval is permission-aware so users only receive answers from documents they are entitled to see. Admins manage roles and user-to-role assignments. Sign-in and session security are stated as checkable outcomes.

### US-009: Sign in via organisation SSO

**Priority:** critical

> As a internal staff member, I want to sign in using my organisation's single sign-on, so that I can access the chatbot with my existing corporate identity.

| ID | Given | When | Then |
|---|---|---|---|
| AC-016 | I have a valid corporate identity in the organisation's identity provider | I sign in through SSO (SAML/OIDC) | I am authenticated and granted access to the chatbot |
| AC-017 | I am not authenticated | I try to open any chat or document page | I am required to sign in before I can proceed |

### US-010: Session expiry and sign-out end access

**Priority:** high

> As a security administrator, I want sessions to expire and to end when a user signs out or is deactivated, so that access cannot continue indefinitely or after an account is revoked.

| ID | Given | When | Then |
|---|---|---|---|
| AC-018 | a user is signed in | the session reaches its configured expiry or the user signs out | the session is ended and the user must re-authenticate to continue |
| AC-019 | a user's account is deactivated | the deactivation takes effect | any existing sessions for that user are ended and they can no longer access the system |

### US-011: Assign roles to users

**Priority:** high

> As a admin, I want roles to be mapped from the identity provider where available, and to assign roles manually otherwise, so that each user has the correct entitlements.

| ID | Given | When | Then |
|---|---|---|---|
| AC-020 | the identity provider supplies role/group claims | a user signs in | their roles are applied from those claims |
| AC-021 | the identity provider does not supply a usable role for a user | I assign a role to that user manually as an admin | the assigned role takes effect for their entitlements |

### US-012: Assign documents to roles/teams

**Priority:** critical

> As a admin, I want to assign documents to roles or teams via tags or groups, so that sensitive documents are only available to entitled users.

| ID | Given | When | Then |
|---|---|---|---|
| AC-022 | a document in the corpus | I assign it to one or more roles/teams (via tag or group) | only users holding a matching entitlement may receive answers from or access that document |

### US-013: Permission-aware retrieval

**Priority:** critical

> As a internal staff member, I want retrieval and answers to respect my entitlements, so that I never see content from documents I am not permitted to access.

| ID | Given | When | Then |
|---|---|---|---|
| AC-023 | a document is restricted to roles I do not hold (e.g. sensitive grid topology/asset data) | I ask a question whose answer would come from that document | that document's content is excluded from retrieval and does not appear in my answer or citations |
| AC-024 | two users with different entitlements ask the same question | each receives an answer | each answer is drawn only from documents that respective user is entitled to see |

## EPIC-004: Audit, Compliance & Data Residency

The system keeps an audit log of queries, answers and document-access events for security/compliance review, designed to North American critical-infrastructure security expectations (NERC CIP). Assumptions to surface: all data (documents, embeddings, chat history, audit logs, S3 storage) is hosted in a North American region; the LLM/embedding provider offers US data residency and a no-training/no-retention guarantee, and document/query content is sent to that provider at index/query time; passwords (where any local credential exists) are stored hashed. This tool does not integrate with SCADA/operational systems, does not handle customer/meter/billing data, and performs no outage-management actions.

### US-014: Audit log of queries, answers and document access

**Priority:** high

> As a security/compliance reviewer, I want an audit log capturing queries, answers and document-access events, so that I can review usage and access for security and compliance purposes.

| ID | Given | When | Then |
|---|---|---|---|
| AC-025 | a user asks a question and receives an answer | the interaction completes | an audit record is created capturing who asked, the query, the answer, the documents accessed and the timestamp |
| AC-026 | audit records exist | I review the audit log as an authorised reviewer | I can see the recorded events and they cannot be edited by ordinary users |

### US-015: North American data residency

**Priority:** high

> As a compliance officer, I want all data to be hosted in a North American region, so that we meet data-residency expectations for critical-infrastructure data.

| ID | Given | When | Then |
|---|---|---|---|
| AC-027 | documents, embeddings, chat history and audit logs are stored | their hosting region is reviewed | all are hosted in a North American region, and the LLM/embedding provider used offers US data residency with a no-training/no-retention guarantee |
| AC-028 | the understanding assumes a hosted provider (e.g. Azure OpenAI) rather than an on-prem model | this requirement is reviewed | it is noted as an open assumption that document/query content is sent to the external provider at index/query time |

### US-016: Scope boundary enforcement

**Priority:** medium

> As a system owner, I want the tool to remain a document Q&A system with no operational integrations, so that it stays within its intended, safe scope.

| ID | Given | When | Then |
|---|---|---|---|
| AC-029 | a user interacts with the chatbot | they ask it to perform any action | the system only answers from documents and offers no SCADA/operational control, no customer/meter/billing data, and no outage-management actions |

## EPIC-005: Responsive Web Access for Field Crews and Staff

Delivered as a responsive web application usable on phone, tablet and desktop browsers while online. Field crews use it via a mobile browser with assumed connectivity. Out of scope for this version: offline/no-connectivity use and any native iOS/Android app.

### US-017: Use the chatbot on a mobile browser

**Priority:** high

> As a field crew member, I want to use the chatbot in a mobile browser while online, so that I can get document-based answers in the field without a native app.

| ID | Given | When | Then |
|---|---|---|---|
| AC-030 | I open the application in a phone browser while connected | I sign in and use the chat | the interface is readable and usable at a mobile screen size and I can ask questions and view answers and citations |
| AC-031 | the same application is opened on a tablet or desktop browser | I use it | the layout adapts appropriately to that screen size |
| AC-032 | offline use is out of scope | I have no connectivity | the application is not expected to function, consistent with the online-only assumption |
<!-- sdlc:auto:end epics -->
