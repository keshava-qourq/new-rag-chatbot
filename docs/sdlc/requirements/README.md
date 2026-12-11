# Product Requirements

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Summary

### REQ-TECH-001 · approved · source: requirements:technology_stack

Product owner approved an exact technology stack: FastAPI backend, AWS cloud, PostgreSQL 16 (with pgvector), React 19 frontend. No substitutions permitted.

Backend: FastAPI 0.115 -- hosts RAG orchestration (chunking, embeddings, permission-aware retrieval, LLM calls) in Python, serves async streaming API to React. Cloud: AWS -- pins documents, embeddings, chat history and audit logs in North American regions for residency/NERC-CIP expectations; hosts PostgreSQL, S3 and the app together. Database: PostgreSQL 16 -- single store for users, roles, document metadata/tags, conversation history, audit log, and (via pgvector) embeddings, enabling permission-aware retrieval in one query. Frontend: React 19 -- responsive SPA for streaming chat, scrollback history, clickable citations across phone/tablet/desktop; large hiring pool for long-term maintenance.

**Related:** NFR-007, NFR-009

### REQ-SVC-001 · approved · source: requirements:services

Approved runtime services: pgvector, Azure OpenAI (LLM), OpenAI embeddings, Amazon S3, Redis queue, and Microsoft Entra ID for SSO.

- Vector store: pgvector inside PostgreSQL -- keeps permission filter and vector search in one query, in-region.
- AI provider: Azure OpenAI (env AZURE_OPENAI_API_KEY, AZURE_OPENAI_ENDPOINT, OPENAI_API_VERSION) -- generates grounded answers; US region, no-training/no-retention commitment.
- Embeddings: OpenAI embeddings (env OPENAI_API_KEY) -- deployed within the same Azure OpenAI US resource so all document text stays under one provider agreement.
- File storage: Amazon S3 (env AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION, S3_BUCKET) -- durable original-file storage in a US/Canada bucket for citation links.
- Queue: Redis (container redis:7-alpine) -- backs background parsing/indexing so uploads don't block chat.
- Auth: Microsoft Entra ID (Azure AD) (env OIDC_CLIENT_ID, OIDC_CLIENT_SECRET, OIDC_ISSUER_URL) -- staff SSO (SAML/OIDC), supplies role/team claims driving entitlements and audit trail.
All required API keys: AWS_ACCESS_KEY_ID, AWS_REGION, AWS_SECRET_ACCESS_KEY, AZURE_OPENAI_API_KEY, AZURE_OPENAI_ENDPOINT, OIDC_CLIENT_ID, OIDC_CLIENT_SECRET, OIDC_ISSUER_URL, OPENAI_API_KEY, OPENAI_API_VERSION, REDIS_URL, S3_BUCKET.

**Related:** NFR-007, NFR-008, NFR-001

### REQ-SCOPE-001 · approved · source: requirements:scope

Scope is a lightweight, document-grounded Q&A chatbot with upload/indexing and permission-aware retrieval; explicitly excludes offline use and native mobile apps.

In scope: conversational chat; answers grounded strictly in indexed documents; source citations/links; honest no-relevant-document response; document upload by content managers (PDF/Word/text/Markdown); automatic indexing; document management (view/replace/delete); per-user saved conversation history; staff SSO; Azure OpenAI for generation; OpenAI embeddings for indexing/retrieval; Amazon S3 file storage.
Out of scope: offline/no-connectivity use at remote sites; native mobile app (iOS/Android).
Regulatory note (for human confirmation, not legal advice): this is a document Q&A tool only -- it performs no SCADA/operational actions, handles no customer/meter/billing data, and takes no outage-management actions, which keeps it outside most NERC CIP/IEC 62443 operational-system obligations; confirm this boundary is acceptable to compliance.

### REQ-FEAT-001 · approved · source: requirements:feature:Sign-in & access

Staff authenticate via organisation SSO before reaching any page; sessions end on expiry, sign-out, or deactivation.

- Sign in with organisation SSO (SAML/OIDC) using existing corporate identity; valid identity is authenticated and granted access.
- Sign-in required for every page: unauthenticated users are redirected to sign in before any chat or document page is reachable.
- Sessions end on expiry, sign-out, or account deactivation; deactivation immediately ends all existing sessions for that user, requiring re-authentication.
Regulatory note: critical-infrastructure access control expectations (e.g. NERC CIP, IEC 62443) typically require hardened access and session controls -- confirm this satisfies the applicable control set.

### REQ-FEAT-002 · approved · source: requirements:feature:Asking questions

Core chat experience: ask questions, get answers grounded only in entitled documents, with citations and an honest no-answer fallback.

- Ask a question in chat: signed-in user types a natural-language question and receives an answer drawn from documents they're entitled to see; an in-progress indicator shows while generating.
- Answers grounded in documents only: derived solely from retrieved passages of entitled, indexed documents; no facts introduced beyond that content.
- Source citations and links: each answer lists source document(s) as links/references; selecting a citation opens the source if the user is entitled.
- Honest no-answer response: when no entitled document is relevant, the bot states it could not find relevant information rather than inventing an answer.

### REQ-FEAT-003 · approved · source: requirements:feature:Conversation history

Each user's conversations are saved and can be revisited, visible only to that user.

- Saved personal conversation history: conversations saved and reopenable later, showing past questions, answers and citations. A user sees only their own conversations in their history.

### REQ-FEAT-004 · approved · source: requirements:feature:Managing documents

Content managers upload, view, replace and delete documents; uploads are validated by format and automatically indexed with visible status.

- Upload documents into the corpus: content manager uploads PDF/Word/plain text/Markdown; file is stored, queued for indexing, and appears in the document list; unsupported formats are rejected with a message naming supported formats.
- Automatic indexing with status: uploaded documents are indexed automatically without a manual step; document list shows status (processing/indexed/failed); content becomes answerable once indexed.
- View, replace and delete documents: content manager can view/replace/delete; replacing supersedes old content and auto re-indexes; deleting removes it from storage and future answers. Users without content-management rights cannot upload, replace or delete.

### REQ-FEAT-005 · approved · source: requirements:feature:Roles & permissions

Roles come from the identity provider (or manual admin assignment); documents are tagged to roles/teams; retrieval and answers strictly respect each user's entitlements.

- Assign roles to users: roles applied from IdP role/group claims at sign-in; where the IdP supplies no usable role, an admin can manually assign one.
- Assign documents to roles or teams: admin tags each document to one or more roles/teams so only matching entitled users may receive answers from or access it.
- Permission-aware retrieval: documents restricted to roles a user lacks are excluded from retrieval and never appear in that user's answers or citations; two users with different entitlements asking the same question get answers drawn only from what each is entitled to see.
Regulatory note: aligns with segregation/hardened-access expectations typical of critical-infrastructure environments (e.g. NERC CIP, IEC 62443) given sensitive grid/asset document handling -- confirm entitlement model meets the applicable control requirements.

### REQ-FEAT-006 · approved · source: requirements:feature:Audit & compliance

Every Q&A interaction is audit-logged and reviewable only by authorised reviewers; the tool is explicitly scoped out of operational/SCADA and customer/billing functions.

- Audit log of activity: every question-and-answer interaction creates an audit record (who asked, query, answer, documents accessed, timestamp); authorised reviewers can review; ordinary users cannot edit.
- Keep the tool within scope: answers only from documents, no SCADA/operational actions, no customer/meter/billing data handling, no outage-management actions.
Regulatory note: NERC CIP -- audit controls (tamper-resistant logging of access to sensitive information) is the applicable control family here; confirm log retention/review process meets the utility's compliance obligations.

### NFR-001 · approved · source: requirements:NFR-001

[performance] Indexing runs in the background so chat requests are never blocked by document parsing/re-indexing.

Document parsing, indexing and re-indexing run in the background on upload or replace, so indexing even a large manual never freezes or slows a chat request.

### NFR-002 · approved · source: requirements:NFR-002

[scalability] Must comfortably support a single utility's workforce and a modest document corpus, not public/high-volume load.

Target: hundreds to low thousands of internal users and thousands of documents.

### NFR-003 · approved · source: requirements:NFR-003

[security] Sessions expire and can be revoked immediately on sign-out or deactivation.

Sessions expire at configured expiry; sign-out or account deactivation immediately ends that user's sessions, requiring re-authentication to continue.
Regulatory note: NERC CIP / IEC 62443 -- hardened access and session control.

### NFR-004 · approved · source: requirements:NFR-004

[security] Any local credential must be stored only in hashed form, never plain text.

Where any local credential exists, passwords are stored only in hashed form.
Regulatory note: NERC CIP -- credential/access control hardening.

### NFR-005 · approved · source: requirements:NFR-005

[privacy] Conversation history is visible only to its owner; no cross-user visibility.

Each user can see only their own saved conversations; no user can view another user's conversation history.

### NFR-006 · approved · source: requirements:NFR-006

[compliance] Audit records of queries, answers and document access cannot be edited by ordinary users; review restricted to authorised reviewers.

Explicitly stated "in keeping with North American critical-infrastructure security expectations (NERC CIP)".
Regulatory note: NERC CIP -- audit controls, tamper-resistant logging.

### NFR-007 · approved · source: requirements:NFR-007

[compliance] All data must be hosted in North America; the LLM/embedding provider must offer US residency with no-training/no-retention guarantees.

Documents, embeddings, chat history and audit logs must be hosted in a North American region; provider must offer US data residency with no-training and no-retention guarantee.
Regulatory note: NERC CIP / data-residency expectations for critical-infrastructure data -- confirm region pinning (AWS + Azure OpenAI US) satisfies this for the specific utility's regulator.

### NFR-008 · approved · source: requirements:NFR-008

[privacy] (Accepted risk) Document and query content is sent to the external hosted LLM/embedding provider at index and query time.

Accepted risk: relies on the provider's US data-residency and no-training/no-retention guarantee rather than a self-hosted or on-premises model.
Regulatory note: data-protection/critical-infrastructure data handling -- confirm this accepted risk is formally sign-off by compliance, given grid/asset document sensitivity.

### NFR-009 · approved · source: requirements:NFR-009

[usability] Must be responsive and usable across phone, tablet and desktop browsers.

The web interface must be readable and usable on a phone browser at mobile screen size, and adapt layout appropriately on tablet and desktop, so field crews and office staff can ask questions and view answers/citations on any device.

### NFR-010 · approved · source: requirements:NFR-010

[availability] (Accepted risk) Online-only; offline/no-connectivity use is explicitly out of scope.

Offline or no-connectivity use is out of scope; the application is not expected to function without connectivity, consistent with an assumption of reliable field connectivity.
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
