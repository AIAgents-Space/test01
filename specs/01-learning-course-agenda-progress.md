# Learning Course Agenda App — Implementation Progress

**Epic:** 01 — Learning Course Agenda (MVP v1)  
**Started:** 2026-06-10  
**Status:** 🟡 In Progress

---

## Checklist

### Foundation
- [x] Next.js 16 + Tailwind CSS project setup
- [x] Playwright installed (Chromium, Firefox, WebKit)
- [x] Dependencies: drizzle-orm, better-sqlite3, @anthropic-ai/sdk, uuid, nodemailer
- [x] SQLite DB schema (courses, sessions, topics, learner_progress)
- [x] Auto-create `data/` directory on startup
- [x] `.gitignore` updated (data/, .env*)

### API Routes
- [x] `GET/POST /api/courses` — list & create courses
- [x] `GET/PUT/DELETE /api/courses/[id]` — course detail, update, delete
- [x] `POST /api/courses/[id]/sessions` — add session
- [x] `PUT/DELETE /api/sessions/[id]` — update/delete session
- [x] `POST /api/sessions/[id]/topics` — add topic
- [x] `PUT/DELETE /api/topics/[id]` — update/delete topic
- [x] `POST /api/ai/generate-course` — AI course structure generation
- [x] `POST /api/ai/generate-topic-content` — AI topic notes (generate + expand)
- [x] `POST /api/ai/suggest-topics` — AI suggest topics for session
- [x] `GET/POST /api/courses/[id]/invite` — list & create invites
- [x] `GET /api/learn/[token]` — learner view data
- [x] `PUT /api/learn/[token]/progress` — save learner progress

### UI Pages
- [x] `/` — Course Dashboard (list, delete)
- [x] `/courses/new` — AI Course Generation flow
- [x] `/courses/[id]` — Agenda Editor (sessions, topics, inline AI)
- [x] `/courses/[id]/invite` — Invite management with link copy
- [x] `/learn/[token]` — Learner view with progress bar + checkboxes

### Verification (Playwright)
- [ ] Dashboard renders & course list works
- [ ] New course form → AI generation → save flow
- [ ] Agenda editor: add/edit/delete sessions and topics
- [ ] Inline AI: generate topic content, expand, suggest topics
- [ ] Invite page: create invite, copy link
- [ ] Learner view: progress bar, topic checkboxes, state persists
- [ ] Error states: invalid token, empty states

---

## Issues Log

| Date | Issue | Status |
|---|---|---|
| 2026-06-10 | `db.all()` received wrong argument type in courses GET | ✅ Fixed |
| 2026-06-10 | `data/` directory not auto-created | ✅ Fixed |
| 2026-06-10 | ANTHROPIC_API_KEY placeholder in .env.local | ⚠️ Needs real key |

---

## Commits

| Hash | Description |
|---|---|
| TBD | Initial implementation: DB, API routes, all UI pages |
