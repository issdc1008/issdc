# Content audit — ISSDC portal

**Date:** 27 November 2026
**Scope:** `frontend/src`, `README.md`, `docs/BLUEPRINT.md`, `backend/app`.

**Implementation status:** this was originally a read-only audit. After approval to start implementing, the P1 safe factual corrections listed in §10 were applied on 27 November 2026 (see §13). No commits have been made; both servers remain running.

---

## 0. Method and counts

- Read `docs/BLUEPRINT.md`, `README.md`, `frontend/src/data/*`, `frontend/src/lib/site.ts`, `frontend/src/lib/demoCredentials.ts`, `frontend/src/lib/useDemoSession.ts`, `frontend/src/pages/LoginPage.tsx`, `backend/app/main.py` and `backend/app/config.py`.
- Ran content inventories over all 44 source files under `frontend/src`.
  - Narrow inventory (`demo|sample|concept|illustrative|mock|frontend-only|unofficial`): **274 matches**.
  - Broader inventory (adds `placeholder|not official|verify|preview|not real|mock`): **411 matches in 44 files**, plus 91 supplementary matches for words like `simulated`, `fictional`, `would`, `nothing…`.
  - A share of these are false positives: `demonstrate` is a verb in official mission text ("demonstrate end-to-end capability"), and CSS `placeholder:` selectors are not content.
- Verified external sources with `webfetch` and `curl -I`: official ISSDC home, about, ISDA, contact, papers, archive announcements pages, and every `https://…` URL found in `frontend/src/data`. **54 of 58 unique URLs returned HTTP 200**; four could not be confirmed from this environment (`apps.issdc.gov.in/apps/auth/login.jsp`, `mrbrowse.issdc.gov.in/MOMLTA/`, `pradan.issdc.gov.in` root and `pradan.issdc.gov.in/` returned 000/404 to curl — these need manual browser confirmation; note that individual PRADAN mission paths such as `/ch2`, `/ch3`, `/as1` did return 200).

---

## 1. Executive summary

**Already working (preserve):** header navigation with hover dropdowns; Explore reduced to GYAAN/VIGYAAN/Research; role-based two-step login with local validation and error handling; dashboard focus routing (`?focus=learning|submissions|projects`); dynamic footer date; English/Hindi switching; accessibility tools; responsive layouts; AI chat widget, FastAPI chat API and RAG pipeline; existing routes; `npm run build` passes.

**Still simulated:** sign-in (hardcoded accounts in `lib/demoCredentials.ts`, `sessionStorage` in `lib/site.ts`), registration, every dashboard record in `data/portal.ts`, events, learning paths, VIGYAAN sample publications, internal portal previews, notifications, CMS, contact/newsletter/events forms, and the chat "demo" fallback mode.

**Verified as official (A):** the institutional description, mission catalogue and mission descriptions, six official announcements with dates and links, 25 document PDF links, four publication PDF links, and the contact directory (names, roles, phones, address) — all match the live official site.

**Fabricated / unverified (B/C):** all `portal.ts` records (applications, submissions, projects, data requests, notifications, content records, admin metrics), five future-dated events, five learning paths, two sample publications, two portal-preview announcements, three "sample listing" proposal opportunities, hard-coded chat transcripts with official-looking citations, and the three sign-in accounts.

**Files that need changes first:** `data/site.ts` (events, learning paths, sample publications, preview announcements, stale copy), `data/portal.ts` (entire file), `pages/EventsPage.tsx`, `pages/GyaanPage.tsx`, `pages/VigyaanPage.tsx`, `pages/portal/*`, `lib/i18n.tsx` (paired English/Hindi), `components/PortalPage.tsx`, `pages/portal/PortalAssistantPage.tsx`.

**Replace first (highest risk of being mistaken for official):** `data/portal.ts` and the future-dated `EVENTS` array — these contain plausible IDs, dates and statuses that look institutional but have no source.

**Needs real backend implementation:** authentication and authorisation, user accounts, persistent portal records, notifications, content publishing, application/data-request workflows. See §9.

**Production-readiness concerns:** hardcoded credentials in frontend source; no server-side validation of role claims (a user can edit `sessionStorage`); no CSRF/session security; factual count mismatches; stale official copy; invented Q&A attributed to real ISSDC URLs; the live official site currently displays a service-paused notice that the concept site does not reflect.

---

## 2. Classification legend

| Code | Meaning | Safe action |
| --- | --- | --- |
| **A** | Verified official information (or a factual claim supported by a source URL) | Keep, refresh wording, cite source |
| **B** | Placeholder / fabricated / unverified data | Replace with sourced data, or remove; **do not just delete the label** |
| **C** | Honest statement about simulated functionality | Keep until the functionality becomes real; then update |
| **D** | UI wording or code identifier | Safe to reword/rename without changing behaviour |

---

## 3. Verified official information (A)

| Item | Location | Source URL / evidence |
| --- | --- | --- |
| Institutional description ("primary data center…", IDSN Bangalore, ingest/processing/archive/dissemination) | `data/officialHome.ts` L1–6, `pages/AboutPage.tsx`, `data/site.ts` MISSIONS intro | https://www.issdc.gov.in/ and https://www.issdc.gov.in/about.html — text matches live page |
| ISDA description and archive contents (raw/reduced/calibration/auxiliary/derived products, PDS standards) | `pages/DataServicesPage.tsx`, `data/site.ts` | https://www.issdc.gov.in/isda.html |
| Mission catalogue (11 missions) and their descriptions | `data/site.ts` L61–~440, `data/officialHome.ts` HOME_TILES | Each record has `officialUrl`; checked examples: https://www.issdc.gov.in/adityal1.html, /astro.html, /chandrayaan1.html, /chandrayaan2.html, /chandrayaan3.html, /marsmission.html, /megha.html, /xposat.html, /youthsat.html, /others.html — all HTTP 200 |
| Official announcements: AstroSat PRADAN bulk download (16-09-2025), Aditya-L1 release (06-01-2025), Chandrayaan-3 release (23-08-2024), Ch2 no lock-in (11-09-2022), Ch2 documents (06-09-2021), AKSAT/GRS & 4U notes (2021) | `data/site.ts` ANNOUNCEMENTS (6 items with `source: "Official ISSDC announcement/update"`), `data/officialHome.ts` | https://www.issdc.gov.in/ and https://www.issdc.gov.in/archive_announcements.html — dates and text match |
| 25 official document PDFs (brochures, payload handbooks, proposals, red book, ATel notes) | `data/site.ts` DOCUMENTS L706–932; all `url` values | https://www.issdc.gov.in/docs/... — all returned 200 in the URL sweep |
| Four publication PDFs: GCR/Heliyon 2019, New Astronomy 2020, ATel GRS1915, ATel 4U1543-47 | `data/site.ts` PUBLICATIONS L1055–1099 | https://www.issdc.gov.in/docs/mr1/2019_Heliyon_GCR%20on%20Mars.pdf ; .../2020_New%20Astronomy_Neutral%20composition.pdf ; .../docs/as1/ATel_GRS1915_plots_v2.pdf ; .../ATel_4U_1543-47_SSM.pdf — all 200 |
| Contact directory: P Guna Sekhar, Sangamesh K R, Himanshu Pandey; address; three phone numbers | `data/site.ts` CONTACT L1209–1239, `pages/ContactPage.tsx` L234–245 | https://www.issdc.gov.in/contactus.html — names, roles, phones and address match exactly; emails are images on the official site and are correctly omitted |
| Real proposal/document URLs used by Research page | `pages/ResearchPage.tsx` L92, L101, L110 | https://www.issdc.gov.in/docs/Aditya/AdityaL1_first_Cycle_AO.pdf ; https://www.issdc.gov.in/docs/as1/AstroSat_proposers_guide_16jan2018.pdf ; https://xpps.issdc.gov.in — the *listing text* is invented (B), the links are real (A) |
| Additional official publication list not yet used by the app | — (opportunity) | https://www.issdc.gov.in/papers.html — 14 real Current Science/IAC/PRL papers with URLs; suitable replacement for sample publications |

**Important live-site caveat:** the official home currently displays: "Some dissemination services of ISSDC are currently paused for operational reasons… contact issdc[at]istrac.gov.in for urgent requirements." (https://www.issdc.gov.in/). Any "data available / download" copy should be checked against this notice before being presented as current.

---

## 4. Fabricated / placeholder content (B)

| Dataset | Location | Why B | Recommended action | Approval? |
| --- | --- | --- | --- | --- |
| 5 events with future dates (2026-11-20 … 2027-02-05), invented titles, times, venues | `data/site.ts` L628–694; `pages/EventsPage.tsx`; `StudentDashboard.tsx` L226 | `sample: true` on type and every record; "not an official ISSDC event listing" | **Remove** or replace with dated official events from https://www.issdc.gov.in/ archive; if none available, show "No verified events currently published" with official link | Yes — removing a visible feature |
| 5 learning paths with invented module lists/durations | `data/site.ts` L956–1041; `pages/GyaanPage.tsx`; `StudentDashboard.tsx` L165 | All `sample: true`; "illustrative interface content" | Replace with official educational material once sourced, or keep only as clearly labelled UI preview | Yes |
| 2 sample publications (`pub-sample-lunar`, `pub-sample-astrosat`) | `data/site.ts` L1101–1120; `pages/VigyaanPage.tsx` L114–126, L212–234 | "Not a real publication"; no URL | Replace with 2–4 entries from https://www.issdc.gov.in/papers.html (real titles + real PDFs) | No — direct replacement with verified data |
| 2 portal-preview announcements (`gyaan-preview`, `vigyaan-preview`) | `data/site.ts` L592–611; `pages/NewsPage.tsx` | `source: "Sample portal preview"`, internal links | Remove from the news feed (they are product announcements, not ISSDC news) | Yes |
| 3 "Sample listing" proposal opportunities | `pages/ResearchPage.tsx` L88–110 | Listing text invented; only the linked PDF/portal is real | Replace listing text with exact titles/dates from the linked official documents | No |
| All portal records: 3 applications (`ISSDC-2026-*`), 4 submissions (`VIG-2026-*`), 3 projects (`PRJ-2026-*`), 3 data requests (`DR-2026-*`), 5 notifications, 6 content records, admin stats/activity/weekly chart | `data/portal.ts` entire file; all `pages/portal/*` | No official source or URL anywhere; invented IDs/dates/metrics | Cannot be made "real" by rewording. Needs a backend + real records, or must stay clearly marked as illustrative | Yes — this is the core product decision |
| Hard-coded chat transcripts with official-looking citations | `components/PortalPage.tsx` L423–431; `pages/portal/PortalAssistantPage.tsx` L121–130 | Invented Q&A labelled "Sources · issdc.gov.in/astro.html" / "…isda.html" | Replace with answers copied verbatim from the cited official pages, or remove the citations | Yes — high risk of misleading users |
| Fabricated sign-in accounts | `lib/demoCredentials.ts` L18–38 | Hardcoded emails/passwords | Replace with backend-authenticated users (§9) | Yes |
| Factual count mismatches | `data/portal.ts` L427–428 (2,480 users, 24 documents), `AdminDashboard` L160–162 ("12 seeded missions", "24 official PDFs"), L232–234, README L254 | Actual data: 11 missions, 25 documents | Correct to 11 / 25 or remove the metrics | No — factual correction |
| Stale official copy ("Chandrayaan-3 … is ready to take off") | `data/officialHome.ts` L89; `lib/i18n.tsx` L128–129 | Verbatim but outdated; mission landed in 2023 | Replace with current official wording from https://www.issdc.gov.in/isda.html | No |
| Local model label "Qwen2.5-1.5B" | `components/MessageBubble.tsx` L98 | README says default is Qwen2.5-0.5B; 1.5B is opt-in | Use the actual model name from `/api/health` (`llm.model`) | No — factual correction |

---

## 5. Demonstration functionality (C) — keep labelled until real

| Feature | Location | Current behaviour |
| --- | --- | --- |
| Sign-in | `lib/site.ts`, `lib/useDemoSession.ts`, `pages/LoginPage.tsx`, `lib/demoCredentials.ts` | `sessionStorage` key `issdc-demo-session-v1`; role/name/email client-side; hardcoded credentials; no server |
| Registration | `pages/RegisterPage.tsx` | Simulated; creates session only; explicitly states nothing is sent |
| Portal banners | `components/portal/PortalUI.tsx` L34–40; `PortalLayout.tsx` L155–158, L270; every dashboard | "Frontend-only demo. Records, statuses and metrics are mock data." |
| Dashboard actions | `pages/portal/StudentDashboard.tsx`, `AuthorDashboard.tsx`, `ScientistDashboard.tsx`, `ApplicationsPage.tsx`, `NotificationsPage.tsx`, `ContentPage.tsx` | Drafts, data requests, preferences, content edits change only React/browser state and reset on reload |
| Contact form | `pages/ContactPage.tsx` L106–118, L226 | Local validation and confirmation only |
| News digest / event registration | `pages/NewsPage.tsx` L75–108; `pages/EventsPage.tsx` L78–82, L168 | Local-only confirmation |
| Chat fallback mode | `lib/api.ts` mode `"demo"`; `lib/types.ts`; `components/MessageBubble.tsx` L99–102; `ChatWindow.tsx` L51, L116–117; `lib/i18n.tsx` L268–272 | Extractive fallback when neither OpenAI nor local model is available; label is honest |
| Portal page / assistant notices | `components/PortalPage.tsx` L141–143, L487–494; `pages/AssistantPage.tsx` L265–269 | Explicit "unofficial, not official ISRO/ISSDC website, verify at source" |

**Do not remove these disclaimers while the underlying functionality is simulated.** Removing them converts honest C statements into deceptive presentation of B data.

---

## 6. UI terminology (D) — safe to reword

| String | Location | Note |
| --- | --- | --- |
| "Demo sign in", "Demo visitor", "demo workspace", "ISSDC portal concept", "concept portal", "frontend concept", "Create demo account", "New sample draft" | Header (now removed Portals button), `PortalLayout.tsx` L193/L225, `LoginPage.tsx` L41/L144/L159, `RegisterPage.tsx`, `GlobalSearch.tsx` L189/L265, `SearchPage.tsx` L48, `NotFoundPage.tsx` | Safe **only** after B/C items are resolved; otherwise keep |
| HTML/CSS placeholders (`placeholder="Search..."`, Tailwind `placeholder:`) | `Composer.tsx`, `GlobalSearch.tsx`, `MissionsPage.tsx`, `DocumentsPage.tsx`, `index.css` L316/320, `theme.css` L332 | False positives — ignore |
| Code identifiers (`DemoSession`, `DemoApplication`, `DEMO_CREDENTIALS`, `useDemoSession`, `DemoBanner`) | `lib/site.ts`, `lib/demoCredentials.ts`, `lib/useDemoSession.ts`, `data/portal.ts`, `PortalUI.tsx` | Rename only as part of the auth/backend phase |
| "Verify at the source.", "AI assistant · verify with", "Always confirm on the official site" | `i18n.tsx` L255/L331, `ChatWindow.tsx` L230, `ResearchPage.tsx` L250–254 | **Keep** — these are good production behaviour, not demo labels |

---

## 7. File-by-file action table

| File | Matches (broad) | Dominant class | Recommended action |
| --- | ---: | --- | --- |
| `data/site.ts` | 45 | A/B | Fix stale Chandrayaan-3 copy; remove/replace preview announcements, 5 events, 5 learning paths, 2 sample publications, optional 3 research opportunities; keep verified missions/announcements/documents/contacts |
| `data/portal.ts` | 14 (plus ~all records) | B | Replace entire dataset with backend records, or keep explicitly illustrative. Correct counts |
| `data/officialHome.ts` | 1 | A | Keep; refresh stale L89 wording |
| `data/search.ts` | 6 | B/C/D | Update descriptions once underlying pages change |
| `lib/i18n.tsx` | 21 | B/C/D | Every English change must update its Hindi pair in the same key; never delete a key used by a page |
| `pages/EventsPage.tsx` | 13 | B/C | Remove or rebuild around verified events |
| `pages/GyaanPage.tsx` | 11 | B/D | Rebuild around verified learning material |
| `pages/VigyaanPage.tsx` | 16 | B/C | Replace 2 sample records from `papers.html`; keep honest workflow copy until backend exists |
| `pages/ResearchPage.tsx` | 13 | B/C/A | Replace opportunity listing text with official document titles/dates |
| `pages/NewsPage.tsx` | 12 | A/B/C | Keep official filter; remove internal preview feed once previews are removed |
| `pages/RegisterPage.tsx` | 20 | C | Replace with real registration when backend auth lands |
| `pages/LoginPage.tsx` | 19 | B/C | Replace hardcoded credentials with API call; preserve two-step UI and error handling |
| `components/PortalPage.tsx` | 11 | C/B | Remove fake transcripts or replace with verbatim sourced answers |
| `components/portal/PortalLayout.tsx` / `PortalUI.tsx` | 10 / 5 | C | Remove banners only when auth/data are real |
| `pages/portal/*` (9 files) | 7–17 each | B/C | Convert to server-backed records; keep focus routing and layout |
| `components/MessageBubble.tsx`, `ChatWindow.tsx`, `lib/api.ts`, `lib/types.ts` | 3–6 each | C/D/A | **No change requested**; only fix model label (`A`) |
| `pages/ContactPage.tsx`, `AboutPage.tsx`, `AssistantPage.tsx`, `DataServicesPage.tsx`, `SearchPage.tsx`, `NotFoundPage.tsx`, `MissionsPage.tsx`, `MissionDetailPage.tsx`, `DocumentsPage.tsx` | 1–9 each | A/D | Keep factual/verification copy; reword "concept" only after content is real |

---

## 8. Authentication review (documentation only — not implemented)

**Current implementation**
- `frontend/src/lib/demoCredentials.ts`: three hardcoded email/password pairs.
- `frontend/src/lib/site.ts`: `setDemoSession/getDemoSession/clearDemoSession` write `sessionStorage["issdc-demo-session-v1"]` with `{name, email, role, createdAt}`; a custom event notifies listeners.
- `frontend/src/lib/useDemoSession.ts`: subscribes to that event.
- `LoginPage.tsx`: compares typed values locally, then navigates to `ROLE_HOME[role]?focus=…`.
- Backend (`backend/app/main.py`) has **no auth endpoints**, no user table, no password hashing, no tokens/cookies. It already has rate limiting for chat and CORS/rate-limit utilities that can be reused.

**Why it is not production-ready**
1. Credentials are shipped in the JS bundle — anyone can read them.
2. Role is client-controlled: editing `sessionStorage` grants any dashboard. No server checks any request.
3. No password hashing, no account lockout, no audit log, no session expiry/rotation, no CSRF protection.
4. No registration verification, no email ownership proof.
5. Portal data changes are local only; there is nothing to authorise.

**Recommended FastAPI implementation (for approval, not yet built)**
- Data model: `User(id, email unique, hashed_password, role, is_active, created_at, last_login)`, `Role` enum matching existing `PortalRole`.
- Password hashing: `passlib` with `bcrypt` or `argon2-cffi`; never store plaintext; constant-time verification.
- Endpoints: `POST /api/auth/register` (or admin-provisioned users), `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`.
- Session strategy: prefer an **HttpOnly, Secure, SameSite=Lax/Strict cookie** holding an opaque server-side session (Redis/DB) for a browser portal; alternatively short-lived JWT access + rotating refresh token. Add CSRF token for state-changing requests if cookie-based.
- Server-side validation on every privileged route: dependency `get_current_user` + `require_role(...)`; never trust a client-sent role.
- Security hardening: rate-limit login attempts, lockout/backoff, email normalisation, secure password policy, audit log of sign-ins and role changes, CORS limited to the deployed origin, HTTPS only, `Secure` cookie flags.
- Migration path: keep the existing two-step login UI and focus routing; swap `setDemoSession`/`matchesDemoCredentials` for API calls; `useDemoSession` becomes "fetch current user"; dashboards fetch records from authenticated endpoints. Do **not** touch the chat API/RAG unless identity is needed for chat history (not required now).
- Suggested libraries: `passlib[argon2]` or `argon2-cffi`, `python-multipart` (if form login), `itsdangerous` for signed session cookies, `sqlalchemy` + `alembic` for users/roles.

**Decision needed:** cookie sessions vs JWT; whether registration is open or admin-provisioned; whether existing three emails become real accounts; data store (SQLite vs Postgres); who is the administrator.

---

## 9. Tests needed (before implementation)

| Area | Test |
| --- | --- |
| Login validation | Correct credentials per role succeed; wrong email/password rejected with inline error; email format validation; role switch resets fields; no auto-login on role selection |
| Role-based navigation | GYAAN/VIGYAAN/Research links go to correct `?role=`; dropdown options open on hover and click; Portals button absent; Explore contains exactly three items |
| Dashboard focus routing | `?focus=learning|submissions|projects` scrolls to the correct `id` and applies highlight; invalid focus value is ignored gracefully |
| Language switching | Every reworded English string has a Hindi pair; toggling keeps the user on the same route; focus routing still works in Hindi |
| Responsive navigation | Hover menus, mobile menu, accessibility controls at 375px / 768px / 1296px; no overflow |
| Data integrity | Document count matches UI claim; mission count matches UI claim; every publication/event has either a verified URL or an explicit sample flag; no fabricated future event dates |
| Auth (future) | Password hashing never plaintext; role claims enforced server-side; session expiry; CSRF; rate limiting |

---

## 10. Prioritized roadmap

1. **P0 — Decisions (you):** choose the meaning of "real" for portal records; approve removing the events feature or sourcing it; approve backend auth design; decide whether the three accounts become real users.
2. **P1 — Safe factual corrections (no behaviour change):** 25 documents / 11 missions counts; Qwen model label from `/api/health`; refresh stale Chandrayaan-3 copy; replace 2 sample publications with `papers.html` entries; replace 3 Research opportunity texts with official titles/dates.
3. **P2 — Content replacement:** remove portal-preview news; remove or source events and learning paths; replace fake chat transcripts with verbatim sourced answers; update `i18n.tsx` Hindi pairs in lockstep.
4. **P3 — Real backend:** users table, hashing, cookie/JWT auth, server-side role checks, persistent dashboards; swap frontend session helpers; then remove demo banners and "concept" wording.
5. **P4 — Tests & CI:** the test matrix in §9; typecheck and build in CI.
6. **P5 — Repo hygiene:** create the first git commit (currently zero commits; all files untracked) and a `.gitignore` review; do not remove the untracked `.tmp-*` screenshots without your approval.

---

## 11. Items requiring your explicit approval

- Removing the Events page content (5 sample events) or replacing it with verified events.
- Removing the GYAAN learning paths (5 sample paths) or supplying official educational sources.
- Removing portal-preview announcements from News.
- Replacing fabricated dashboard records with backend data (i.e., committing to real backend work).
- Whether `student@gmail.com` / `author@gmail.com` / `scientist@gmail.com` become real accounts, and what the admin account should be.
- Cookie sessions vs JWT; SQLite vs Postgres; open registration vs admin-provisioned users.
- Any change to the chat widget, LLM integration, embeddings, retrieval pipeline or chat API — none is proposed in this audit.
- Git commits and any deletion of untracked files.

---

## 13. P1 implementation completed (27 November 2026)

| Change | File | Verification |
| --- | --- | --- |
| Replaced 2 fabricated publications with official ISSDC-hosted documents: "Science Results from Chandrayaan-2 Mission (Version 1.0)" (https://www.issdc.gov.in/docs/ch2/science_results_from_ch-2.pdf) and the AstroSat review article by P. C. Agrawal in Physics News (https://www.issdc.gov.in/docs/as1/ASTROSAT%20Article%20by%20P.C.Agrawal%20in%20PHYSICS%20NEWS%20July-December%202016%20Issue.pdf) | `data/site.ts` PUBLICATIONS | Both URLs HTTP 200; VIGYAAN page shows new titles, no "Sample manuscript" |
| Refreshed stale Chandrayaan-3 "ready to take off" copy with current wording sourced from https://www.issdc.gov.in/isda.html; updated the paired Hindi translation and the file header note | `data/officialHome.ts`, `lib/i18n.tsx` | English and Hindi home tiles verified in browser |
| Corrected document count 24 → 25 (actual `DOCUMENTS` records) and mission count 12 → 11 (actual `MISSIONS` records) | `data/portal.ts`, `pages/portal/AdminDashboard.tsx`, `README.md` | Admin dashboard shows 11 / 25; no old counts remain |
| Replaced 3 "Sample listing" research opportunities with verified official documents/portal and their exact titles/dates, read from the linked PDFs | `pages/ResearchPage.tsx` | Aditya-L1 first-cycle AO (Jan 2026) and AstroSat Proposers Guide v1.2 (16 Jan 2018) verified via `pdftotext`; XPoSat portal retains "check current cycles" wording |
| Earlier chat wording fix removed only "LOCAL AI + LIVE WEB" and "LOCAL AI" labels | `ChatWindow.tsx`, `MessageBubble.tsx` | No such text on dev or backend-served build |
| Removed three fabricated chat transcripts that presented invented answers with real official citations (`issdc.gov.in/astro.html` / `isda.html`), replacing them with neutral "open the chat / try this question" prompts. The real chat API and RAG were untouched. | `components/PortalPage.tsx`, `pages/portal/PortalAssistantPage.tsx`, `pages/AssistantPage.tsx` | No `Sources · issdc.gov.in` strings remain in `frontend/src`; assistant pages verified in browser; no console errors |
| Added a Vitest + Testing Library test suite covering login validation, role dropdown, dashboard focus routing, language switching, header navigation and data integrity; `npm test` runs it | `frontend/package.json`, `vite.config.ts`, `frontend/src/test/*` | 15 tests pass in 4 files |
| Replaced browser-only authentication with server-backed auth (P3). Chosen design: SQLite users/sessions, PBKDF2-SHA256 hashes, HttpOnly SameSite session cookie + CSRF cookie, seeded accounts (student/author/scientist + `admin@gmail.com`/`admin@123`), server-side role check; no chat/RAG changes | `backend/app/auth.py`, `backend/app/main.py`, `frontend/src/lib/auth.ts`, `sessionStore.ts`, `rolePortals.ts`, `useDemoSession.ts`, `App.tsx`, `LoginPage.tsx`, `RegisterPage.tsx`, `PortalLayout.tsx`, `PortalUI.tsx`, `.env.example`, `README.md` | Login, role mismatch, author/admin login, registration and sign-out verified in browser and with curl; `npm test` 15/15; build passes |
| Replaced the five invented future-dated events with verified official ISSDC announcements (titles, dates and source links from issdc.gov.in) and removed the simulation/registration UI; removed the two portal-preview announcements from News. Updated Student Dashboard, global search copy and News filters | `data/site.ts`, `pages/EventsPage.tsx`, `pages/NewsPage.tsx`, `pages/portal/StudentDashboard.tsx`, `data/search.ts` | Events page shows 5 sourced updates with official links; News shows 6 official announcements and no "Portal previews"/"Sample" labels |
| Added a microphone button to the chat composer (browser SpeechRecognition) that dictates into the input; sending still requires Enter. Added an EN/HI speech-language toggle (defaults to the site language, auto-adapts to the script spoken) and Hindi labels. Added a system-prompt rule that the assistant replies in the language of the user's question | `components/Composer.tsx`, `lib/useSpeechRecognition.ts`, `lib/i18n.tsx`, `src/test/composer.test.tsx`, `backend/app/prompts.py` | Mic, language toggle and Send render together; English/Hindi dictation and unsupported-browser tests pass; Hindi question receives a Devanagari answer |
| Enforced role isolation: signed-in users see only their own dashboard link (and admin-only Content management) in the portal sidebar and on the portal overview cards; direct URLs to another role's dashboard redirect to the signed-in role's home. Guests can still preview all routes | `components/portal/PortalLayout.tsx`, `pages/portal/PortalIndexPage.tsx`, `App.tsx`, `src/test/roleAccess.test.tsx` | Student/author/admin sessions verified in browser: only their own links appear; `/portal/author` as student redirects to `/portal/student` |
| `npm run build` passes after every change; `frontend/dist` rebuilt | `frontend/dist` | Both servers return 200; no console errors |

**Still pending:** the five learning paths (still explicitly labelled sample/illustrative and tied to no official source), remaining "concept/demo" wording around simulated dashboard records, and P5 git commits. Completed: fake transcripts, events, portal-preview announcements, P4 tests, P3 backend auth, and the chat microphone addition. The learning-path decision from P0 remains open.

**Test caveats:** the responsive-navigation test checks the mobile toggle and links in jsdom; Tailwind breakpoint behaviour still requires the browser check already performed manually. `npm install` for the test tooling reported npm audit warnings (7 vulnerabilities, including 2 critical) in transitive dev/test packages; no production dependency was added.

---

## 12. Limitations

- The original audit phase was read-only; the P1 changes recorded in §13 were applied later with explicit approval. Sections 3–11 describe the audited state and still document the P2/P3 items that remain.
- Source verification used public official pages reachable from this environment; four URLs could not be confirmed by curl and are marked for manual checking.
- The audit does not assert that editorial paraphrases of mission facts are legally or institutionally approved — only that they match the cited official pages.
- The subagent line-level inventory (411 + 91 matches across 44 files) is summarised here by dataset and file; exact line numbers for every string are available in the working session and can be exported on request.
