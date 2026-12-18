# LaunchPad — career preparation platform for students (15–23)

LaunchPad brings scattered career information (roadmaps, free courses, certifications, tutorials, industry requirements) into one organised place. Students pick a career path, follow a step-by-step roadmap, track progress, build a portfolio, and see **what employers actually ask for**, measured from real public job postings with AI.

> Final semester project. Full-stack (Next.js + PostgreSQL/pgvector), JWT auth with roles, REST API, and real AI integration: LLM skill extraction, embeddings, a vector database, a RAG advisor, a tool-calling agent, and traces/logs.

## Features

| Area | What it does |
|---|---|
| Career paths | 5 fields (Software Development, Data Science & AI, UI/UX & Graphic Design, Digital Marketing, Electrical Engineering), each with an 8-step, 4-stage roadmap |
| Resource library | 55+ curated resources, filters (career, type, level, free), **semantic search** using embeddings, save/complete, students can suggest resources (admin review) |
| Progress tracking | Mark roadmap steps in progress/done, progress %, next steps on the dashboard |
| Portfolio | Add projects, certificates, achievements, experience with skills and links; optional public portfolio page `/u/:id` |
| Industry requirements tracker | Pulls public job postings from **Arbeitnow**, **Remotive** and (optional) **Adzuna** APIs → classifies them by career → **LLM extracts skills/tools/qualifications** → aggregates "% of postings asking for X". Runs weekly (Vercel Cron) or on demand |
| AI career advisor (RAG) | Question → embedding → pgvector similarity search over the library, roadmaps and job-market summaries → Gemini answers **only from retrieved passages** with numbered citations |
| Skill-gap agent | Gemini **function-calling agent** with 4 tools (profile, industry demand, compare skills, search resources) produces a readiness score, gaps and an action plan. Links are validated against what the agent actually retrieved |
| Traces & logs | Every AI call (pipeline, chat, agent) is stored with each step's input/output/latency and shown in the admin panel. Optional mirroring to Langfuse |
| Admin panel | Stats, run pipeline, rebuild RAG index, moderate suggested resources, inspect traces |
| API docs | Swagger UI at `/api-docs` (OpenAPI spec at `/api/openapi`) |

If no AI key is configured, the app still works end to end in **offline mode**: dictionary-based skill extraction, hashed bag-of-words embeddings and a deterministic agent workflow. The admin panel shows which mode is active.

## Tech stack

- **Frontend:** Next.js 15 (App Router, React 19), Tailwind CSS 4
- **Backend:** Next.js Route Handlers (REST API), Zod validation, consistent error handling
- **Database:** PostgreSQL + **pgvector** (Supabase in production, embedded PGlite locally/tests)
- **Auth:** bcrypt password hashing, JWT (HS256) in an httpOnly cookie, roles `student` / `admin`, middleware-protected pages, ownership checks in SQL
- **AI:** Google Gemini (`gemini-flash-latest` for generation, `gemini-embedding-001` at 768 dimensions for embeddings)
- **Hosting:** Vercel (app + weekly cron), Supabase (database)
- **Testing:** Vitest (unit + integration tests against a real in-memory Postgres with pgvector), GitHub Actions CI

## Run locally

Requires Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:3000 — uses an embedded database in ./.data, no setup needed
npm test           # 24 unit + integration tests
```

Local admin login: `admin@example.com` / `admin12345` (only created when no `DATABASE_URL` is set). Add `GEMINI_API_KEY` to `.env.local` to switch on real AI.

## Deploy (Supabase + Vercel)

1. **Database:** create a Supabase project. Open **Connect** and copy the **Transaction pooler** connection string, then replace `[YOUR-PASSWORD]` with your database password.
2. **App:** on Vercel, import this GitHub repository and add these **Environment Variables** before deploying:

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | the Supabase connection string |
   | `JWT_SECRET` | any long random string (40+ characters) |
   | `ADMIN_EMAIL` / `ADMIN_PASSWORD` | the admin account to create |
   | `GEMINI_API_KEY` | key from Google AI Studio |
   | `CRON_SECRET` | any random string (protects the weekly job) |
   | `ADZUNA_APP_ID` / `ADZUNA_APP_KEY` | optional |
   | `LANGFUSE_PUBLIC_KEY` / `LANGFUSE_SECRET_KEY` | optional |

3. Deploy. The build runs `scripts/migrate.ts`, which creates the tables, seeds careers/roadmaps/resources, creates the admin and builds the RAG index.
4. Log in as admin → **Admin → Fetch & analyse jobs**. Free AI tiers are rate-limited, so each click analyses up to 40 postings; click "Analyse 40 more" a few times to fill the tracker.

## Project structure

```
src/app/            pages (UI) and src/app/api/** REST endpoints
src/components/     React components
src/lib/            db, auth, schema, seed data, insights, indexer (RAG), resources
src/lib/ai/         Gemini client, embeddings, advisor (RAG), agent, tracing
src/lib/pipeline/   job sources, classifier, LLM extraction, skill dictionary, pipeline runner
scripts/            migrate (runs on deploy), run-pipeline (CLI)
tests/              Vitest unit + integration tests
docs/               architecture, data model and diagrams
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for diagrams, the data model and design decisions.

## Data sources and ethics

Job postings come only from APIs that allow programmatic access (no scraping of LinkedIn/Indeed). Postings are analysed and linked back to the source, never republished. Current sources skew towards European and remote roles; this is a known limitation (see docs). User data is minimised (age group instead of date of birth, private portfolio by default).
