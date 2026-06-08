# Learning Course Agenda App — Brainstorming

**Concept:** An app to manage learning course agendas with AI support for topics and texts.

---

## Round 1 — Core Purpose & Users

### Q1: Who is the primary user of this app?

- [ ] **A** — Individual learner (student managing their own learning path)
- [x] **B** — Course creator / teacher (building agendas for others) ← **recommended**
- [ ] **C** — Both learner and creator (dual-role: build a course AND go through it)
- [ ] **D** — Team / organization (multiple instructors, shared courses)

**Answer:**

---

### Q2: What is the core unit of content in this app?

- [ ] **A** — Course → Modules → Lessons (3 levels)
- [x] **B** — Course → Sessions/Days → Topics (3 levels, time-oriented) ← **recommended**
- [ ] **C** — Course → Topics only (2 levels, flat)
- [ ] **D** — Learning Path → Courses → Modules → Lessons (4 levels)

**Answer:**

---

### Q3: What does "AI supporting with topics and texts" mean to you?

- [ ] **A** — AI suggests topics to add to a course based on a title/goal
- [ ] **B** — AI writes lesson content / explanatory text for each topic
- [ ] **C** — AI helps reorder/structure the agenda for better learning flow
- [x] **D** — All of the above ← **recommended**
- [ ] **E** — Something else (describe in answer)

**Answer:**

---

### Q4: Is this a web app, desktop app, or mobile app?

- [ ] **A** — Web app (browser-based) ← **recommended**
- [ ] **B** — Desktop app (Electron / native)
- [ ] **C** — Mobile app (iOS / Android)
- [x] **D** — Web app + mobile (responsive / PWA)

**Answer:**

---

## Round 2 — Course Structure & Features

### Q5: How does a course creator typically start building a course?

- [x] **A** — Enter a course title/goal, then AI proposes a full session structure ← **recommended**
- [ ] **B** — Manually create sessions first, then optionally ask AI for help
- [ ] **C** — Import from an existing outline (text, PDF, spreadsheet)
- [ ] **D** — A mix: start from scratch OR import OR AI-generate

**Answer:**

---

### Q6: What is the key action a creator does with a "Session/Day"?

- [ ] **A** — Just a container with a title and date; topics are the real content
- [x] **B** — Session has a title, date, duration, and a short description/goal ← **recommended**
- [ ] **C** — Session has all of the above plus materials (files, links, slides)
- [ ] **D** — Sessions are purely time-blocks; content lives only at the topic level

**Answer:**

---

### Q7: What does the AI-generated "text" for a topic look like?

- [ ] **A** — A short summary / learning objective (1–3 sentences)
- [ ] **B** — A full lesson script (several paragraphs, ready to present)
- [x] **C** — Structured notes: key points, explanation, examples ← **recommended**
- [ ] **D** — Creator chooses depth per topic (summary / notes / full script)

**Answer:**

---

### Q8: Do learners (students) ever log in to this app?

- [ ] **A** — No, it's creator-only; output is exported/shared as PDF or link
- [ ] **B** — Yes, learners can view the agenda (read-only)
- [x] **C** — Yes, learners can view AND track their own progress ← **recommended**
- [ ] **D** — Not in v1, but planned for later

**Answer:**

---

## Round 3 — UI/UX & Navigation

### Q9: What is the main view for a course creator managing their agenda?

- [ ] **A** — Calendar / timeline view (sessions laid out on a calendar)
- [x] **B** — List/outline view (sessions as collapsible rows, topics nested inside) ← **recommended**
- [ ] **C** — Kanban board (sessions as columns, topics as cards)
- [ ] **D** — Split view: outline on the left, content editor on the right

**Answer:**

---

### Q10: How does the creator interact with AI during editing?

- [ ] **A** — A floating chat panel / sidebar (like a co-pilot)
- [x] **B** — Inline AI buttons on each session/topic ("✨ Generate", "✨ Expand") ← **recommended**
- [ ] **C** — A dedicated "AI Workshop" page separate from the agenda editor
- [ ] **D** — Both inline buttons AND a chat panel

**Answer:**

---

### Q11: What does the learner's view look like?

```
Option A — Timeline / progress bar
┌──────────────────────────────────────────┐
│ Course: Intro to Python         40% done │
│ ████████████░░░░░░░░░░░░░░░░░░░░         │
│                                          │
│ ✅ Day 1 · Variables & Types             │
│ ✅ Day 2 · Control Flow                  │
│ ▶ Day 3 · Functions          ← current  │
│ ○ Day 4 · OOP                            │
└──────────────────────────────────────────┘

Option B — Card grid per session
┌──────────┐ ┌──────────┐ ┌──────────┐
│ ✅ Day 1 │ │ ✅ Day 2 │ │ ▶ Day 3  │
│ Variables│ │ Control  │ │Functions │
└──────────┘ └──────────┘ └──────────┘
```

- [x] **A** — Timeline / progress bar view ← **recommended**
- [ ] **B** — Card grid per session
- [ ] **C** — Same outline view as creator (but read-only with checkboxes)
- [ ] **D** — Learner chooses their preferred view

**Answer:**

---

### Q12: How does a learner mark progress?

- [ ] **A** — Mark entire sessions as complete
- [x] **B** — Mark individual topics as complete (granular) ← **recommended**
- [ ] **C** — Automatic progress based on time spent / quiz results
- [ ] **D** — Both sessions and topics can be marked

**Answer:**

---

## Round 4 — Auth, Data & Tech Stack

### Q13: How do users sign in?

- [ ] **A** — Email + password only
- [ ] **B** — Email + password AND social login (Google) ← **recommended**
- [ ] **C** — Magic link / passwordless email only
- [x] **D** — No auth in v1 (single-user, local only)

**Answer:**

---

### Q14: Where is data stored?

- [ ] **A** — Cloud database (users, courses, progress all stored server-side) ← **recommended**
- [ ] **B** — Local-first (browser storage / SQLite), optional cloud sync
- [ ] **C** — Fully local, no backend (exported files only)
- [ ] **D** — Undecided
- [x] **E**   Next.js + SQLite

**Answer:**

---

### Q15: Which AI provider / model powers the app?

- [x] **A** — Anthropic Claude (claude-sonnet-4-6 or similar) ← **recommended**
- [ ] **B** — OpenAI GPT-4o
- [ ] **C** — Configurable by the user (bring your own API key)
- [ ] **D** — Undecided — keep it provider-agnostic for now

**Answer:**

---

### Q16: What is the preferred tech stack for the frontend + backend?

- [x] **A** — Next.js (React) + Tailwind + Supabase (auth + DB) ← **recommended**
- [ ] **B** — React (Vite) + Node/Express backend + PostgreSQL
- [ ] **C** — SvelteKit + Supabase
- [ ] **D** — Something else (describe in answer)

**Answer:**

---

### Q17: Should the app support exporting a course?

- [ ] **A** — No export needed
- [ ] **B** — Export to PDF (printable agenda)
- [ ] **C** — Export to PDF + Markdown
- [x] **D** — Export to PDF + shareable public link (read-only URL for learners) ← **recommended**

**Answer:**

---

## Round 5 — Enrollment & MVP Scope

### Q18: How do learners get access to a course?

- [ ] **A** — Creator shares a public link; anyone with the link can view + track
- [x] **B** — Creator invites learners by email; they sign up and get access ← **recommended**
- [ ] **C** — Learners browse a public catalog and self-enroll
- [ ] **D** — Creator shares an enrollment code that learners enter

**Answer:**

---

### Q19: Can a creator manage multiple courses?

- [x] **A** — Yes, a creator has a dashboard listing all their courses ← **recommended**
- [ ] **B** — Yes, but limited to 3 courses in free tier, unlimited in paid
- [ ] **C** — One active course at a time (simple v1 scope)
- [ ] **D** — Undecided

**Answer:**

---

### Q20: What should be in v1 (MVP) vs. deferred to later?

**Mark which features belong in v1:**

- [x] **Must have (v1):** Course creation with AI-generated session structure
- [x] **Must have (v1):** Inline AI buttons to generate/expand topic content
- [x] **Must have (v1):** Creator outline editor (add/edit/reorder sessions & topics)
- [x] **Must have (v1):** Learner view with progress tracking (topic checkboxes)
- [x] **Must have (v1):** Email invite for learners
- [ ] **Defer (v2):** Shareable public link / PDF export
- [ ] **Defer (v2):** AI agenda reordering suggestions
- [ ] **Defer (v2):** Mobile PWA optimizations
- [ ] **Defer (v2):** Creator analytics (how many learners enrolled, % completed)

*Adjust the checkboxes above — check [x] for v1, uncheck [ ] for defer.*

**Answer / notes:**

---
