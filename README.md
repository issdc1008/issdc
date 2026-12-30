# ISSDC Portal

A production portal for the **Indian Space Science Data Center (ISSDC)** — India's
gateway to space science data. The project combines the public ISSDC-style site
with role-based student, author, scientist and administrator workspaces, a
database-backed content system, and **Chat ISSDC**, a retrieval-augmented
assistant powered by a local Qwen model.

> Deployment note: confirm authorization, branding and content ownership with
> ISSDC/ISRO before publishing a public instance. The portal links to official
> mission data and documents but does not host or mirror data files.

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Router |
| Backend | FastAPI, SQLAlchemy 2, Pydantic |
| Database | PostgreSQL in production; SQLite for local development |
| Assistant | llama.cpp + Qwen2.5-1.5B-Instruct (GGUF), local only |
| Retrieval | Local knowledge base (`data/kb.json`) with hybrid vector + BM25 search, optional live web fallback |
| Web server | Nginx + Let's Encrypt on a Linux VPS |
| Auth | Server-side accounts, PBKDF2-HMAC-SHA256 passwords, opaque HttpOnly session cookies, CSRF tokens |

## Architecture

```
Browser
  │  HTTPS
  ▼
Nginx  ──►  FastAPI (127.0.0.1:8000)
              ├── /api/auth/*       accounts and sessions
              ├── /api/portal/*     role-based workspaces
              ├── /api/content/*    public content from the database
              ├── /api/chat/stream  local Qwen answer stream (SSE)
              └── static frontend   frontend/dist
                        │
                        ▼
                 PostgreSQL / SQLite
```

Public missions, news, events, documents, publications, announcements,
learning paths and GYAAN courses are **read from the database**, not scraped
on each request. Public content is seeded from `data/official_content.json`
and the LMS curriculum from `data/lms_content.json`; both retain their official
ISSDC/ISRO source URLs. Re-sync by editing those files and running the seed
commands; requests stay fast and independent of the official site's
availability.

## Features

- Official-style landing page with carousel, mission tiles, announcements,
  accessibility controls, global search, portals and a floating assistant.
- Real public content collections served by `/api/content/*`.
- GYAAN learning portal: searchable course catalogue, guided lessons, saved
  progress, notes and bookmarks, end-of-course assessments and certificates.
- Student workspace: application tracking, learning dashboard, notifications
  and recommended courses.
- Author workspace: draft creation, submission tracking and review stages.
- Scientist workspace: research projects, collaborators and data requests.
- Administration: content management, users and roles, live metrics and audit
  activity.
- Server-side registration, sign-in, sign-out and role enforcement. No client
  accounts or client-side session storage.
- Chat ISSDC with SSE streaming, source citations, grounding checks and a local
  model only. If the model is unavailable the API reports an error; it does not
  fall back to canned or extractive answers.
- PostgreSQL for production, automatic schema creation, startup seeding of an
  empty database, contact and newsletter storage.

## Repository layout

```
backend/
  app/
    main.py             FastAPI app, auth endpoints, assistant endpoints
    api_public.py       public content, search, contact, newsletter
    api_lms.py          public GYAAN catalogue and lesson API
    api_lms_portal.py   enrolment, progress, assessments, certificates
    api_portal.py       role-based portal API
    auth.py             password hashing, sessions, CSRF
    db.py               SQLAlchemy models and engine
    deps.py             auth/role dependencies
    seed_content.py     official content import
    seed_lms.py         GYAAN curriculum import
    create_admin.py     administrator bootstrap/rotation
    llm.py              local answer engine and grounding checks
    local_llm.py        llama.cpp model loading and generation
    rag/                ingestion, retrieval and knowledge-base store
  requirements.txt
frontend/
  src/
    pages/              public pages and portal workspaces
    components/         site, chat and portal UI
    lib/                API clients, auth, content provider, hooks
    data/               shared types and official site constants
  package.json
data/
  official_content.json curated official records (committed)
  lms_content.json      curated GYAAN curriculum (committed)
  kb.json               generated knowledge-base snapshot (committed)
deploy/
  nginx.conf            HTTPS reverse proxy
  nginx-bootstrap.conf  first certificate issuance
  issdc.service         systemd unit
  issdc.env.example     production environment template
  backup.sh             database + data backup
  README.md             step-by-step VPS deployment
```

## Local development

### 1. Backend

```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
```

Copy the environment template and adjust if needed:

```bash
cp ../.env.example ../.env
```

The repository includes a knowledge-base snapshot (`data/kb.json`). Rebuild it
only when the official sources change (needs network access):

```bash
.venv/bin/python -m app.rag.ingest
```

Start the API:

```bash
.venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` to `127.0.0.1:8000`.

From the project root, `./start.sh dev` starts the API and the Vite dev server
together; `./start.sh` serves the built frontend from the API on port 8000.

### 3. Database and seed data

The default development database is `data/issdc.db`. To use another database,
set `DATABASE_URL`:

```bash
# SQLite
DATABASE_URL=sqlite:////absolute/path/issdc.db

# PostgreSQL
DATABASE_URL=postgresql+psycopg://issdc:password@127.0.0.1:5432/issdc
```

Schema creation and content seeding run automatically on startup when the
database is empty. To seed or update explicitly:

```bash
cd backend
.venv/bin/python -m app.seed_content
.venv/bin/python -m app.seed_content --verify-urls   # check official URLs
```

### 4. Administrator account

There is no default administrator password. Create one from the environment
(`ISSDC_ADMIN_EMAIL` + `ISSDC_ADMIN_PASSWORD`, minimum 12 characters) or with:

```bash
cd backend
.venv/bin/python -m app.create_admin --email admin@example.org --name "Administrator"
```

The command prompts for the password, or accepts `--password`.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | `sqlite:///data/issdc.db` | SQLAlchemy database URL |
| `ALLOWED_ORIGINS` | localhost ports | Comma-separated CORS allow-list |
| `LOCAL_LLM_ONLY` | `1` | Ignore any OpenAI key; local model only |
| `LOCAL_MODEL_PATH` | `models/qwen2.5-1.5b-instruct-q4_k_m.gguf` | GGUF model file |
| `LOCAL_MODEL_CONTEXT_WINDOW` | `3072` | Context window in tokens |
| `LOCAL_MODEL_THREADS` | `12` (auto) | llama.cpp CPU threads |
| `LOCAL_MODEL_MAX_NEW_TOKENS` | `220` | Maximum answer length |
| `LOCAL_MODEL_WARMUP` | `1` | Preload the model at startup |
| `WEB_SEARCH_ENABLED` | `1` | Allow live web lookup for current facts |
| `WEB_SEARCH_TIMEOUT_SECONDS` | `5` | Per-request web timeout |
| `WEB_SEARCH_FETCH_PAGES` | `0` | Fetch full pages from search results |
| `TOP_K` | `6` | Retrieved chunks per question |
| `MAX_HISTORY_MESSAGES` | `10` | Conversation turns sent to the model |
| `ISSDC_ADMIN_EMAIL` | *(empty)* | Bootstrap administrator email |
| `ISSDC_ADMIN_PASSWORD` | *(empty)* | Bootstrap administrator password (12+ chars) |

The full production template, including database and service settings, is in
`deploy/issdc.env.example`.

## Authentication and roles

- Registration is open to `student`, `author` and `scientist` roles.
- Administrators are created only through the environment bootstrap or
  `app.create_admin`.
- Passwords are hashed with PBKDF2-HMAC-SHA256 (260,000 iterations).
- Session tokens are random, stored as SHA-256 hashes, sent as HttpOnly
  cookies, and expire after eight hours.
- Mutating requests require the `X-CSRF-Token` header matching the CSRF cookie.
- `require_roles` enforces workspace permissions on the server; navigation
  filtering in the UI is only a convenience.
- Deactivating a user invalidates their sessions on the next request.

## API overview

Public:

- `GET /api/health`
- `GET /api/content/{missions|news|events|documents|publications|announcements|learning-paths}`
- `GET /api/lms/courses` and `GET /api/lms/courses/{slug}`
- `GET /api/lms/courses/{slug}/lessons/{lesson_slug}`
- `GET /api/search?q=...`
- `POST /api/contact`
- `POST /api/newsletter`
- `POST /api/chat` and `POST /api/chat/stream`

Authentication:

- `GET /api/auth/me`
- `POST /api/auth/login`
- `POST /api/auth/register`
- `POST /api/auth/logout`

Portal (authenticated, role-checked):

- `GET /api/portal/summary`
- `GET/POST/PATCH /api/portal/applications`
- `GET/PATCH /api/portal/notifications`
- `GET/POST/PATCH /api/portal/submissions`
- `GET/POST/PATCH /api/portal/projects`
- `GET/POST/PATCH /api/portal/data-requests`
- `GET/POST/PATCH/DELETE /api/portal/content`
- `GET/PATCH /api/portal/users`
- `GET /api/portal/activity` and `GET /api/portal/metrics`
- `GET /api/portal/lms/dashboard`
- `GET /api/portal/lms/courses/{slug}/state`
- `POST /api/portal/lms/courses/{slug}/enroll`
- `PUT /api/portal/lms/courses/{slug}/lessons/{lesson_slug}/{complete|bookmark|note}`
- `POST /api/portal/lms/courses/{slug}/assessment`
- `GET /api/portal/lms/certificates` and `GET /api/portal/lms/certificates/{id}`

## Build and tests

```bash
cd frontend
npx tsc --noEmit
npm run build
npm test

cd ../backend
.venv/bin/python -m compileall -q app
```

The frontend build is emitted to `frontend/dist` and served by FastAPI. In
production Nginx proxies to FastAPI; see `deploy/README.md`.

## Production

The complete VPS procedure is documented in [`deploy/README.md`](deploy/README.md):
service user, PostgreSQL, model, environment file, frontend build, content seed,
systemd, Nginx, Let's Encrypt, backups and updates.

Quick health check after deployment:

```bash
curl -fsS https://issdc.example.org/api/health | python3 -m json.tool
```

Expected assistant state:

```json
{
  "llm": {
    "configured": true,
    "mode": "local",
    "model": "qwen2.5-1.5b-instruct-q4_k_m.gguf"
  }
}
```

## Content and attribution

`data/official_content.json` is the curated source for public content. Every
record keeps its official URL. Update the file, run the seed command, and
rebuild if the UI changed. The portal does not host mission data; all data and
document downloads open the relevant official ISSDC/ISRO service.
