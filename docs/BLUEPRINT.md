# ISSDC portal — working blueprint (as of 27 November 2026)

Copy/paste this file into ChatGPT/Claude when asking what to do next. It describes the
current folder contents, every change made so far, the diagrams of the flows, what is
still unfinished, and a ready-to-use follow-up prompt.

---

## 1. Project snapshot

| Item | Value |
| --- | --- |
| Project root | `/home/issdc/Pictures/intern_bot` |
| Frontend | React 18 + TypeScript + Vite 4 + Tailwind + framer-motion, `HashRouter` |
| Backend | FastAPI (`backend/app/main.py`), serves `frontend/dist` at `/` and the chat API |
| Chat API | `/api/health`, `/api/knowledge`, `/api/chat`, `/api/chat/stream` |
| Dev server | `http://localhost:5173` (running) |
| Backend server | `http://127.0.0.1:8000` (running) |
| Git state | `master` branch, **no commits yet**; everything is untracked |
| Current build | `frontend/dist/index.html` → `assets/index-6f31a9df.js`, `index-03ece357.css` |
| Verification | `npm run build` passes (`tsc --noEmit && vite build`); all flows tested in browser; no console errors |

---

## 2. Folder map (what exists)

```
intern_bot/
├── README.md                     # main documentation (updated with role entry points)
├── start.sh                      # starts FastAPI, optionally Vite dev server
├── .env.example                  # environment template
├── docs/
│   └── embedding.html            # pre-existing doc
│   └── BLUEPRINT.md              # this file
├── backend/
│   ├── requirements.txt
│   └── app/
│       ├── main.py               # FastAPI app, endpoints, StaticFiles mount
│       ├── config.py             # paths, OpenAI, web search, vector store settings
│       ├── context.py            # assistant context/knowledge
│       ├── llm.py, local_llm.py  # model backends (OpenAI + local GGUF)
│       ├── prompts.py
│       ├── web_search.py
│       └── rag/                  # chunker, embedder, ingest, retriever, store
├── data/                         # runtime data / vector store
├── models/                       # local model files
└── frontend/
    ├── package.json
    ├── dist/                     # built site served by the backend
    └── src/
        ├── App.tsx               # all routes
        ├── main.tsx
        ├── components/
        │   ├── site/             # SiteHeader, SiteFooter, SiteLayout, GlobalSearch, ui
        │   ├── portal/           # PortalLayout, PortalUI
        │   ├── ChatWidget/ChatWindow/Composer/MessageBubble/Markdown/SourceList
        │   ├── AccessibilityTools, AccessibilityBadgeIcon, Brand, ThemeToggle
        │   ├── OfficialHeader, PortalPage, TypingIndicator
        ├── data/
        │   ├── site.ts           # missions, news, events, learning paths, publications, NAV_ITEMS
        │   ├── officialHome.ts
        │   ├── portal.ts         # applications, submissions, projects, notifications, content
        │   └── search.ts         # search index
        ├── lib/
        │   ├── site.ts           # sessionStorage helpers, ROLE_HOME, ROLE_LABELS, isEmail, dates
        │   ├── demoCredentials.ts# NEW: accounts + role → entry/focus mapping
        │   ├── useFocusSection.ts# NEW: ?focus= scroll + highlight hook
        │   ├── lastUpdated.ts    # NEW: dynamic footer date
        │   ├── useDemoSession.ts, i18n.tsx (en/hi), api.ts, types.ts, theme.tsx, accessibility.tsx, constants.ts, utils.ts
        ├── pages/
        │   ├── HomePage, AboutPage, MissionsPage, MissionDetailPage, DataServicesPage
        │   ├── GyaanPage, VigyaanPage, ResearchPage
        │   ├── NewsPage, EventsPage, DocumentsPage, ContactPage, SearchPage, AssistantPage
        │   ├── LoginPage, RegisterPage, NotFoundPage
        │   └── portal/           # PortalIndex, Student, Author, Scientist, Admin dashboards,
        │                         # Applications, Notifications, Content, Assistant
        └── index.css, theme.css, vite-env.d.ts
```

---

## 3. Route map

| Route | Purpose |
| --- | --- |
| `/` | Public home |
| `/about`, `/missions`, `/missions/:slug`, `/data` | Public content pages |
| `/gyaan`, `/vigyaan`, `/research` | Concept pages — still exist, but no longer in the main Explore menu |
| `/news`, `/events`, `/documents`, `/contact`, `/search`, `/assistant` | Other public pages (removed from Explore) |
| `/login?role=student\|author\|scientist` | Role entry login pages |
| `/login` | Generic login — starts at role picker |
| `/register` | Frontend-only registration demo |
| `/portal` | Portal overview |
| `/portal/student`, `/portal/author`, `/portal/scientist`, `/portal/admin` | Role dashboards |
| `/portal/applications`, `/notifications`, `/content`, `/assistant` | Shared workspace pages |

---

## 4. Work completed so far

**W1 — Dynamic footer date.**
New `frontend/src/lib/lastUpdated.ts` computes today's date with `Intl.DateTimeFormat` (English `en-GB`, Hindi `hi-IN`). `SiteFooter.tsx` uses it with `t(english, hindi)`; the stale `16 September, 2025` string and its i18n key were deleted. It self-updates daily (now showing 26/27 November 2026 depending on the day).

**W2 — Role entry points.**
`NAV_ITEMS` in `frontend/src/data/site.ts`: Explore now contains only GYAAN → `/login?role=student`, VIGYAAN → `/login?role=author`, Research & Collaboration → `/login?role=scientist`. The three matching `data/search.ts` entries point to the same login URLs.

**W3 — Credentials module.**
New `frontend/src/lib/demoCredentials.ts`:
- student: `student@gmail.com` / `student@123`, entry `GYAAN`, focus `learning`
- author: `author@gmail.com` / `author@123`, entry `VIGYAAN`, focus `submissions`
- scientist: `scientist@gmail.com` / `scientist@123`, entry `Research & Collaboration`, focus `projects`
- Admin has no fixed credentials (legacy preview).

**W4 — Two-step login (final state).**
`LoginPage.tsx`:
- Step 1: no credential fields, no role tiles; a chevron button in the top-right of the box opens a dropdown with Student / Author / Scientist / Administration. A "Choose a role" button also opens it.
- Step 2: choosing a role reveals **empty** Email and Password fields. Choosing a role does NOT sign in directly.
- Credentials are checked locally; wrong values show inline errors and stay on `/login`.
- Correct values call `setDemoSession` (sessionStorage key `issdc-demo-session-v1`) and navigate to `ROLE_HOME[role]` with `?focus=...`.
- "Change workspace" returns to step 1. The old "Student workspace / hint" info box was removed.
- Admin accepts any valid email + 6+ character password.

**W5 — Dashboard section deep-linking.**
New `frontend/src/lib/useFocusSection.ts` reads `?focus=`, delays ~80 ms so the portal layout's scroll-to-top runs first, then scrolls `#section-<focus>` into view. `PortalUI.tsx` `Panel` gained an optional `id`. Dashboards now have `id="section-learning"` (student), `id="section-submissions"` (author), `id="section-projects"` (scientist), each with a highlight ring when focused.

**W6 — Header cleanup.**
Removed the teal "Portals" dropdown button and state/imports from `SiteHeader.tsx`, plus the equivalent mobile "Portal" button. The mobile expanded menu still has its `PORTAL_LINKS` grid.

**W7 — Hover dropdowns.**
`DesktopDropdown` in `SiteHeader.tsx` now opens on `onMouseEnter` and closes on `onMouseLeave`; click, Escape and outside-click still work. Applies to **Missions** and **Explore**.

**W8 — Docs + build.**
`README.md` documents role entry points, credentials, and flow. `npm run build` was run after every change so `frontend/dist` (served by FastAPI on port 8000) matches the dev server.

**W9 — Verification.**
Browser-tested: nav links, hover menus, role dropdown, empty fields, wrong-password rejection, all three correct logins, focus scrolling/highlighting, footer date rollover, no console errors.

---

## 5. Diagrams

### 5.1 Architecture

```mermaid
flowchart LR
    U[Browser] --> R[HashRouter]
    R --> SITE[SiteLayout public pages]
    R --> LOGIN[LoginPage /login]
    R --> PORTAL[PortalLayout /portal/*]
    PORTAL --> ST[Student dashboard]
    PORTAL --> AU[Author dashboard]
    PORTAL --> SC[Scientist dashboard]
    PORTAL --> AD[Admin dashboard]
    LOGIN --> CREDS[lib/demoCredentials.ts]
    LOGIN --> SESS[lib/site.ts sessionStorage]
    CREDS --> FOCUS[lib/useFocusSection.ts ?focus=]
    SITE --> NAV[data/site.ts NAV_ITEMS]
    SITE --> DATE[lib/lastUpdated.ts footer date]
    R --> BE[FastAPI :8000 serves dist + chat API]
```

### 5.2 Header navigation

```mermaid
flowchart TD
    H[Header] --> HOME[Home]
    H --> MISSIONS[Missions ▾ hover/click] --> M[9 mission links]
    H --> ISDA[ISDA]
    H --> ABOUT[About]
    H --> C[Contact / Feedback]
    H --> E[Explore ▾ hover/click]
    E --> G[GYAAN → /login?role=student]
    E --> V[VIGYAAN → /login?role=author]
    E --> R[Research & Collaboration → /login?role=scientist]
    X[Removed: Portals button; Data & Services, News, Events, Document Archive, Chat ISSDC from Explore] -.-> H
```

### 5.3 Login sequence

```mermaid
sequenceDiagram
    actor User
    User->>Explore: Click GYAAN / VIGYAAN / Research
    Explore->>LoginPage: /login?role=X
    LoginPage->>User: Step 1: chevron role menu, no fields
    User->>LoginPage: Pick role (or keep preselected)
    LoginPage->>User: Step 2: empty Email + Password
    User->>LoginPage: Type credentials
    LoginPage->>LoginPage: Compare with demoCredentials.ts
    alt Wrong
        LoginPage->>User: Inline error, stay on /login
    else Correct
        LoginPage->>SessionStore: Save name/email/role
        LoginPage->>Dashboard: /portal/ROLE?focus=SECTION
        Dashboard->>Panel: Scroll + highlight section
    end
```

### 5.4 Footer date

```mermaid
flowchart LR
    A[new Date at render] --> B[Intl en-GB / hi-IN] --> C[lastUpdatedEnglish / lastUpdatedHindi] --> D[SiteFooter] --> E[Last updated on: today]
```

---

## 6. Files changed / added (exact list)

| File | Change |
| --- | --- |
| `frontend/src/lib/lastUpdated.ts` | NEW — dynamic date |
| `frontend/src/lib/demoCredentials.ts` | NEW — accounts, entry labels, focus targets |
| `frontend/src/lib/useFocusSection.ts` | NEW — `?focus=` scroll/highlight |
| `frontend/src/pages/LoginPage.tsx` | Rewritten several times to final two-step auth UI |
| `frontend/src/components/site/SiteFooter.tsx` | Dynamic date |
| `frontend/src/lib/i18n.tsx` | Removed stale date key |
| `frontend/src/data/site.ts` | Explore trimmed to 3 login links |
| `frontend/src/data/search.ts` | 3 search entries → login URLs |
| `frontend/src/components/portal/PortalUI.tsx` | `Panel` accepts `id` |
| `frontend/src/pages/portal/StudentDashboard.tsx` | `section-learning` + ring |
| `frontend/src/pages/portal/AuthorDashboard.tsx` | `section-submissions` + ring |
| `frontend/src/pages/portal/ScientistDashboard.tsx` | `section-projects` + ring |
| `frontend/src/components/site/SiteHeader.tsx` | Portals removed; hover dropdowns |
| `README.md` | Updated role-entry/credential documentation |
| `frontend/dist/*` | Rebuilt repeatedly |

---

## 7. What is still "demo / sample / concept" (unfinished)

An earlier request to "change all demo things to the real one" was **not applied** — the clarifying question was dismissed, so no data or wording was changed. Current count: **274** visible `demo|sample|concept|illustrative|mock|frontend-only|unofficial` matches in `frontend/src`.

Largest remaining hotspots:

| File | Matches |
| --- | --- |
| `data/site.ts` | 36 |
| `lib/i18n.tsx` | 18 |
| `pages/VigyaanPage.tsx` | 14 |
| `pages/EventsPage.tsx` | 13 |
| `pages/ResearchPage.tsx` | 12 |
| `pages/RegisterPage.tsx` | 12 |
| `data/portal.ts` | 11 |
| `pages/GyaanPage.tsx` | 11 |
| `pages/NewsPage.tsx` | 11 |
| `pages/portal/PortalIndexPage.tsx` | 11 |
| `pages/portal/ScientistDashboard.tsx` | 11 |
| All portal dashboards + PortalLayout + PortalUI + chat components | remainder |

Also still browser-only: session in `sessionStorage`, no server-side user store, mock portal records, demo chat mode label.

---

## 8. Things to do next (candidates, not yet approved)

1. **Decide the meaning of "real".**
   - (a) Cosmetic: remove/reword all demo/sample/concept labels, keep current data.
   - (b) Real content: replace mock records with verified ISSDC/ISRO data (needs approved sources).
   - (c) Real auth: server-backed login endpoint + persistent users instead of `sessionStorage`.
   - (d) All three.
2. **If (a):** sweep the 274 strings, update `i18n.tsx` Hindi pairs in lockstep, keep rereading build.
3. **If (b):** map each mock dataset (`data/site.ts`, `data/portal.ts`) to an official source; do not invent official facts or document links.
4. **If (c):** add FastAPI auth endpoints, hash passwords, issue tokens/cookies, replace `useDemoSession`/`setDemoSession`, update the chat widget if it needs identity.
5. **General hardening:** add git commits (repo currently has none), add tests for login validation and focus routing, check accessibility of hover-only menus on touch devices.
6. **Footer/copyright:** the `© 2008-2025 Copyright` line is still the original text; ask whether to update it.

---

## 9. Ready-to-paste prompt for ChatGPT

```
You are continuing an ISSDC portal concept built with React 18 + TypeScript + Vite +
Tailwind and a FastAPI backend. Read the attached BLUEPRINT.md first.

Current state:
- Public header: Home, Missions (hover dropdown), ISDA, About, Contact, Feedback,
  Explore (hover dropdown with ONLY GYAAN, VIGYAAN, Research & Collaboration).
  The Portals button was removed.
- GYAAN/VIGYAAN/Research open /login?role=student|author|scientist.
- Login has two steps: a chevron role menu (no fields) -> empty email/password
  fields. Credentials are checked locally against demoCredentials.ts; wrong ones
  error; correct ones create a sessionStorage session and open the role dashboard
  with ?focus=learning|submissions|projects, which scrolls and highlights a panel.
- Footer date is dynamic (new Date + Intl), always today.
- 274 demo/sample/concept labels still exist across frontend/src.
- Repo has no commits; npm run build passes; both servers run (5173, 8000).

Question: Given the blueprint, what should I do next? Please give me:
1) a prioritized plan,
2) the exact files to edit with the reason for each,
3) a concrete implementation order with verification steps,
4) any risks (especially presenting mock data as official, or touching chat widget),
5) a short prompt I can hand back to the coding agent for the first task.
Assume I want to keep the current navigation/login behaviour unless I say otherwise.
```
