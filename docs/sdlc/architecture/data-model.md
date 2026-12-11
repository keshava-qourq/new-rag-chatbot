# Data Model

<!-- sdlc:auto:start entities -->
### users

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| oidc_subject | text | False | — | False |
| email | text | False | — | False |
| display_name | text | False | — | True |
| is_active | boolean | False | — | False |
| created_at | timestamptz | False | — | False |

### roles

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| name | text | False | — | False |
| is_admin | boolean | False | — | False |
| is_content_manager | boolean | False | — | False |
| description | text | False | — | True |

### user_roles

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| user_id | uuid | False | users.id | False |
| role_id | uuid | False | roles.id | False |
| source | text | False | — | False |
| assigned_at | timestamptz | False | — | False |

### documents

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| title | text | False | — | False |
| file_type | text | False | — | False |
| s3_key | text | False | — | False |
| status | text | False | — | False |
| version | integer | False | — | False |
| uploaded_by | uuid | False | users.id | False |
| created_at | timestamptz | False | — | False |
| updated_at | timestamptz | False | — | False |

### document_entitlements

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| document_id | uuid | False | documents.id | False |
| role_id | uuid | False | roles.id | False |

### document_chunks

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| document_id | uuid | False | documents.id | False |
| chunk_index | integer | False | — | False |
| content | text | False | — | False |
| embedding | vector(1536) | False | — | False |
| page_ref | text | False | — | True |

### conversations

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| user_id | uuid | False | users.id | False |
| title | text | False | — | True |
| created_at | timestamptz | False | — | False |

### messages

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| conversation_id | uuid | False | conversations.id | False |
| role | text | False | — | False |
| content | text | False | — | False |
| citations | jsonb | False | — | True |
| created_at | timestamptz | False | — | False |

### sessions

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| user_id | uuid | False | users.id | False |
| token_hash | text | False | — | False |
| expires_at | timestamptz | False | — | False |
| revoked_at | timestamptz | False | — | True |
| created_at | timestamptz | False | — | False |

### audit_log

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| user_id | uuid | False | users.id | False |
| event_type | text | False | — | False |
| query_text | text | False | — | True |
| answer_text | text | False | — | True |
| document_ids | jsonb | False | — | True |
| created_at | timestamptz | False | — | False |
<!-- sdlc:auto:end entities -->

<!-- sdlc:auto:start relationships -->
| Source | Target | Type |
|---|---|---|
| users | user_roles | one-to-many |
| roles | user_roles | one-to-many |
| documents | document_entitlements | one-to-many |
| roles | document_entitlements | one-to-many |
| documents | document_chunks | one-to-many |
| users | conversations | one-to-many |
| conversations | messages | one-to-many |
| users | sessions | one-to-many |
| users | audit_log | one-to-many |
<!-- sdlc:auto:end relationships -->

<!-- sdlc:auto:start er-diagram -->
```mermaid
erDiagram
  users {
    uuid id PK
    text oidc_subject
    text email
    text display_name
    boolean is_active
    timestamptz created_at
  }
  roles {
    uuid id PK
    text name
    boolean is_admin
    boolean is_content_manager
    text description
  }
  user_roles {
    uuid id PK
    uuid user_id FK
    uuid role_id FK
    text source
    timestamptz assigned_at
  }
  documents {
    uuid id PK
    text title
    text file_type
    text s3_key
    text status
    integer version
    uuid uploaded_by FK
    timestamptz created_at
    timestamptz updated_at
  }
  document_entitlements {
    uuid id PK
    uuid document_id FK
    uuid role_id FK
  }
  document_chunks {
    uuid id PK
    uuid document_id FK
    integer chunk_index
    text content
    vector_1536_ embedding
    text page_ref
  }
  conversations {
    uuid id PK
    uuid user_id FK
    text title
    timestamptz created_at
  }
  messages {
    uuid id PK
    uuid conversation_id FK
    text role
    text content
    jsonb citations
    timestamptz created_at
  }
  sessions {
    uuid id PK
    uuid user_id FK
    text token_hash
    timestamptz expires_at
    timestamptz revoked_at
    timestamptz created_at
  }
  audit_log {
    uuid id PK
    uuid user_id FK
    text event_type
    text query_text
    text answer_text
    jsonb document_ids
    timestamptz created_at
  }
  users ||--o{ user_roles : "one-to-many"
  roles ||--o{ user_roles : "one-to-many"
  documents ||--o{ document_entitlements : "one-to-many"
  roles ||--o{ document_entitlements : "one-to-many"
  documents ||--o{ document_chunks : "one-to-many"
  users ||--o{ conversations : "one-to-many"
  conversations ||--o{ messages : "one-to-many"
  users ||--o{ sessions : "one-to-many"
  users ||--o{ audit_log : "one-to-many"
```
<!-- sdlc:auto:end er-diagram -->
