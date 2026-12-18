# Architecture and system design

## 1. System architecture

```mermaid
flowchart LR
  U[Student / Admin browser] -->|HTTPS| FE[Next.js pages<br/>React UI]
  FE -->|fetch JSON| API[Next.js API routes<br/>REST + Zod validation]
  MW[Middleware<br/>JWT check, role check] --> FE
  API --> AUTH[Auth<br/>bcrypt + JWT cookie]
  API --> DB[(PostgreSQL + pgvector<br/>Supabase)]
  API --> AI[AI layer]
  AI --> GEM[Google Gemini<br/>generation + embeddings]
  AI --> DB
  CRON[Vercel Cron<br/>weekly] --> PIPE[Industry tracker pipeline]
  ADMIN[Admin panel] --> PIPE
  PIPE --> JOBS[Job APIs<br/>Arbeitnow · Remotive · Adzuna]
  PIPE --> GEM
  PIPE --> DB
  AI -.optional.-> LF[Langfuse]
```

Single deployable Next.js application: the frontend (React server and client components) and the backend (route handlers under `/api`) share one codebase and one deployment. All persistent state lives in PostgreSQL; vectors are stored in the same database via pgvector, so there is no separate vector service to operate.

## 2. Data model

```mermaid
erDiagram
  CAREERS ||--o{ ROADMAP_STEPS : has
  CAREERS ||--o{ RESOURCES : groups
  CAREERS ||--o{ JOB_POSTINGS : classifies
  CAREERS ||--o{ USERS : "goal of"
  USERS ||--o{ USER_PROGRESS : tracks
  ROADMAP_STEPS ||--o{ USER_PROGRESS : "progress on"
  USERS ||--o{ SAVED_RESOURCES : saves
  RESOURCES ||--o{ SAVED_RESOURCES : "saved as"
  USERS ||--o{ PORTFOLIO_ITEMS : owns
  USERS ||--o{ RESOURCES : suggests
  JOB_POSTINGS ||--o{ JOB_SKILLS : requires
  USERS ||--o{ AI_TRACES : triggers
  CAREERS ||--o{ KNOWLEDGE_CHUNKS : about

  USERS { int id PK; text email UK; text password_hash; text role; text age_group; int career_id FK; text[] skills; bool portfolio_public }
  CAREERS { int id PK; text slug UK; text name; text description; text[] title_keywords; text[] search_terms }
  ROADMAP_STEPS { int id PK; int career_id FK; text stage; int position; text title; text[] skills }
  RESOURCES { int id PK; int career_id FK; text url UK; text type; text level; bool is_free; text status }
  USER_PROGRESS { int user_id PK; int step_id PK; text status }
  SAVED_RESOURCES { int user_id PK; int resource_id PK; text status }
  PORTFOLIO_ITEMS { int id PK; int user_id FK; text kind; text title; text url; text[] skills; date achieved_on }
  JOB_POSTINGS { int id PK; text source; text external_id; int career_id FK; text title; text description; timestamptz processed_at }
  JOB_SKILLS { int id PK; int job_id FK; int career_id; text name; text category }
  KNOWLEDGE_CHUNKS { int id PK; text source_type; text source_key; text content; vector embedding; text embedding_model }
  AI_TRACES { int id PK; int user_id FK; text kind; jsonb input; jsonb output; jsonb steps; int latency_ms; text status }
  PIPELINE_RUNS { int id PK; text trigger; text status; jsonb stats }
```

Key constraints: `UNIQUE(source, external_id)` makes ingestion idempotent; `UNIQUE(job_id, name)` prevents double-counting a skill; an HNSW index on `knowledge_chunks.embedding` (cosine) keeps vector search fast.

## 3. Use cases

```mermaid
flowchart LR
  V((Visitor)) --> UC1[Browse careers & roadmaps]
  V --> UC2[Search resource library]
  V --> UC3[View industry tracker]
  V --> UC4[Sign up / log in]
  S((Student)) --> UC5[Choose career goal & skills]
  S --> UC6[Track roadmap progress]
  S --> UC7[Save / complete resources]
  S --> UC8[Manage portfolio, make public]
  S --> UC9[Ask AI advisor]
  S --> UC10[Run skill-gap agent]
  S --> UC11[Suggest a resource]
  A((Admin)) --> UC12[Run job pipeline]
  A --> UC13[Approve / reject resources]
  A --> UC14[Rebuild RAG index]
  A --> UC15[Inspect AI traces]
  T((Scheduler)) --> UC12
  J((Job APIs)) -.data.-> UC12
  G((Gemini)) -.AI.-> UC9 & UC10 & UC12
```

A student inherits every visitor use case; an admin inherits every student use case.

## 4. AI flows

### Industry requirements tracker (pipeline)

```mermaid
sequenceDiagram
  participant T as Cron / Admin
  participant P as Pipeline
  participant J as Job APIs
  participant L as Gemini
  participant D as Postgres
  T->>P: run
  P->>J: fetch Arbeitnow pages, Remotive feed, Adzuna searches
  P->>P: classify each posting by title keywords (career)
  P->>D: insert postings (ON CONFLICT DO NOTHING)
  loop batches of 6 unprocessed postings (time-boxed)
    P->>L: extract requirements → JSON
    P->>P: normalise names (alias dictionary)
    P->>D: insert job_skills, mark processed
  end
  P->>D: rebuild insight summaries as knowledge chunks
  P->>L: embed new/changed chunks
  P->>D: store vectors, log pipeline_run + trace
```

### RAG career advisor

1. Embed the question (`RETRIEVAL_QUERY`, 768-d).
2. pgvector cosine search over `knowledge_chunks` (careers, roadmap stages, resources, job-market summaries), top 6.
3. Prompt Gemini with numbered passages and strict instructions to answer only from them and cite `[n]`.
4. Return answer + sources; store a trace with the embed, retrieve and LLM steps.

### Skill-gap agent

A loop of up to 8 turns using Gemini function calling. Tools: `get_student_profile`, `get_industry_demand`, `compare_skills`, `search_resources`. The model decides which tools to call; the server executes them and returns results. The final JSON report is sanitised: score clamped 0–100 and resource links kept only if they were returned by `search_resources` during this run (prevents hallucinated URLs). If the model fails to finish, a deterministic workflow with the same tools produces the report.

## 5. Security

- Passwords hashed with bcrypt (cost 10); sessions are HS256 JWTs in `httpOnly`, `SameSite=Lax`, `Secure` (production) cookies, 7-day expiry.
- Role re-read from the database on each API request; middleware blocks protected pages; admin-only endpoints return 403.
- Ownership enforced in SQL (`WHERE id=$1 AND user_id=$2`).
- All input validated with Zod; all SQL parameterised; model output rendered without raw HTML.
- Per-user rate limits on AI endpoints (40 chat / 10 agent runs per hour).
- Security headers (`X-Frame-Options`, `nosniff`, `Referrer-Policy`); cron endpoint protected by a bearer secret.
- Data minimisation: age group only, private portfolios by default, no email/age on public pages.

## 6. Design decisions

| Decision | Reason |
|---|---|
| One Next.js app for frontend + API | One deployment, shared types, fewer moving parts for a solo project |
| pgvector instead of a separate vector DB | Same database, transactional consistency, SQL filters combined with similarity search |
| LLM extraction + alias dictionary | LLM handles any wording and German postings; dictionary merges synonyms so counts are meaningful |
| Offline fallbacks for every AI feature | The app never breaks if the free AI quota runs out or the key is missing |
| Embedding model stored per chunk | Switching models automatically triggers re-embedding; never mixes vector spaces |
| Time-boxed pipeline batches | Fits serverless time limits and free-tier rate limits; remaining postings are processed next run |

## 7. Known limitations and future work

- Job data skews to Europe and remote roles; local boards (e.g. Rozee.pk) would need a partnership or an official API.
- Career classification uses title keywords; a small classifier model could improve recall.
- Future: mentor accounts, email reminders, CV export from portfolio, Urdu interface, more careers (medicine, law, business).
