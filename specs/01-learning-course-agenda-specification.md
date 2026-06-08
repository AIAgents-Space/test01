# Learning Course Agenda App — Specification

**Version:** 1.0  
**Date:** 2026-06-08  
**Status:** Draft

---

## 1. Overview

A web application (responsive / PWA) for **course creators** to build and manage learning agendas, powered by AI that suggests topics, generates structured lesson content, and helps improve course structure. Learners can be invited to view courses and track their progress.

---

## 2. Users & Roles

| Role | Description |
|---|---|
| **Creator** | Builds and manages courses. No login required in v1 (single-user, local). |
| **Learner** | Invited via email. Views course agenda and marks topics complete. Accessed via a magic/invite link (no full account required in v1). |

> **Auth note:** v1 has no login for the creator (single-user local app). Learners receive an invite link that gives token-based read+progress-write access to a specific course — no password or account setup needed. Full auth (creator accounts, Google login) is deferred to v2.

---

## 3. Content Structure

```
Course
└── Session (Day)
    └── Topic
```

### 3.1 Course
| Field | Type | Notes |
|---|---|---|
| `id` | UUID | Primary key |
| `title` | string | e.g. "Intro to Python" |
| `goal` | text | One-paragraph description of what learners will achieve |
| `created_at` | datetime | |
| `updated_at` | datetime | |

### 3.2 Session
| Field | Type | Notes |
|---|---|---|
| `id` | UUID | |
| `course_id` | UUID | FK → Course |
| `title` | string | e.g. "Day 3 · Functions" |
| `date` | date | Scheduled date |
| `duration_minutes` | integer | e.g. 90 |
| `description` | text | Goal / summary for this session |
| `order` | integer | Display order |

### 3.3 Topic
| Field | Type | Notes |
|---|---|---|
| `id` | UUID | |
| `session_id` | UUID | FK → Session |
| `title` | string | e.g. "Defining functions with def" |
| `content` | text (markdown) | AI-generated structured notes |
| `order` | integer | Display order within session |

### 3.4 LearnerProgress
| Field | Type | Notes |
|---|---|---|
| `id` | UUID | |
| `course_id` | UUID | |
| `invite_token` | string | Unique token per invite |
| `learner_email` | string | |
| `completed_topic_ids` | JSON array | List of completed topic IDs |
| `last_active_at` | datetime | |

---

## 4. Tech Stack

| Layer | Technology |
|---|---|
| Framework | **Next.js** (App Router) |
| Styling | **Tailwind CSS** |
| Database | **SQLite** (via `better-sqlite3` or Drizzle ORM + SQLite) |
| AI | **Anthropic Claude** (`claude-sonnet-4-6`) via `@anthropic-ai/sdk` |
| PDF Export | `@react-pdf/renderer` or `puppeteer` |
| Auth (v1) | None for creator; token-based invite links for learners |
| Hosting | Vercel (Next.js) or self-hosted |

---

## 5. Features

### 5.1 Creator — Course Dashboard
- List of all courses with title, session count, learner count
- "New Course" button → triggers AI course generation flow
- Edit / delete / archive courses

### 5.2 Creator — Course Creation (AI Flow)
1. Creator enters **course title** and **goal** (free text)
2. AI proposes a full session structure: session titles, dates (spaced by default), and 3–5 topic titles per session
3. Creator reviews, accepts, edits, or regenerates the proposal
4. Course is saved to SQLite

### 5.3 Creator — Agenda Editor
- **List/outline view**: sessions as collapsible rows, topics nested inside
- Drag-and-drop reorder for sessions and topics
- Inline edit for session title, date, duration, description
- Inline edit for topic title

**AI inline actions per session:**
- `✨ Suggest topics` — AI proposes additional topics for this session
- `✨ Reorder for flow` — AI suggests a better ordering of topics

**AI inline actions per topic:**
- `✨ Generate content` — AI writes structured notes for this topic
- `✨ Expand` — AI enriches existing content with more detail/examples

### 5.4 AI Content Format (per topic)

```markdown
## [Topic Title]

**Key Points**
- Point 1
- Point 2
- Point 3

**Explanation**
[2–3 paragraph explanation of the concept]

**Examples**
- Example 1: ...
- Example 2: ...

**Common Mistakes**
- ...
```

### 5.5 Learner Invites
- Creator enters one or more email addresses on the course page
- App generates a unique invite link per email (token stored in `LearnerProgress`)
- Email is sent with the link (via a simple email service, e.g. Resend or nodemailer in v1)
- Learner opens link → sees the course, no login required

### 5.6 Learner View
- **Timeline / progress bar** at the top showing overall % complete
- Sessions listed vertically with status icons: ✅ complete, ▶ in progress, ○ not started
- Clicking a session expands it showing topics with checkboxes
- Checking a topic marks it complete (saved via API to `LearnerProgress`)
- Session auto-marks as complete when all its topics are checked

```
┌──────────────────────────────────────────────┐
│ Intro to Python                   40% done   │
│ ████████████░░░░░░░░░░░░░░░░░░░░░░           │
│                                              │
│ ✅ Day 1 · Variables & Types                 │
│ ✅ Day 2 · Control Flow                      │
│ ▶ Day 3 · Functions           ← current     │
│   ☑ Defining functions with def             │
│   ☑ Parameters and return values            │
│   ☐ Lambda functions                        │
│ ○ Day 4 · OOP                               │
└──────────────────────────────────────────────┘
```

### 5.7 Export
- **PDF export**: full course agenda with all sessions, topics, and AI content
- **Shareable public link**: read-only URL (no progress tracking) for sharing without an invite

---

## 6. Navigation & Pages

| Route | Description |
|---|---|
| `/` | Course dashboard (list of all courses) |
| `/courses/new` | New course creation flow (AI generation) |
| `/courses/[id]` | Agenda editor (creator view) |
| `/courses/[id]/invite` | Invite management page |
| `/learn/[token]` | Learner view (accessed via invite link) |
| `/courses/[id]/share` | Public read-only view |

---

## 7. UI/UX Principles

- **Clean, minimal editor** — the agenda outline is the hero; AI actions are secondary (small `✨` buttons)
- **Responsive / PWA** — mobile-first layout; agenda readable on phone for learners
- **Optimistic UI** — topic checkboxes update instantly; sync to server in background
- **No distraction** — creator editor has no sidebar by default; AI results appear inline as expandable panels

---

## 8. MVP Scope (v1)

### Included
- [x] Course creation with AI-generated session structure
- [x] Inline AI buttons to generate/expand topic content
- [x] Creator outline editor (add/edit/reorder sessions & topics)
- [x] Learner view with progress tracking (topic checkboxes + progress bar)
- [x] Email invite for learners (token-based, no account required)
- [x] Multiple courses per creator (local dashboard)
- [x] SQLite local database (no cloud sync)

### Deferred to v2
- [ ] Creator authentication (email+password, Google OAuth)
- [ ] Cloud database / multi-device sync
- [ ] PDF export
- [ ] Shareable public read-only link
- [ ] AI agenda reordering suggestions (session level)
- [ ] Mobile PWA optimizations (offline mode, install prompt)
- [ ] Creator analytics (enrollment count, % completion per learner)

---

## 9. Data Flow — AI Generation

```
Creator types title + goal
        │
        ▼
POST /api/ai/generate-course
        │
        ▼
Anthropic Claude (claude-sonnet-4-6)
  System prompt: course design expert
  User prompt: title + goal + desired session count
        │
        ▼
Structured JSON response:
{
  sessions: [
    {
      title: string,
      description: string,
      suggestedDurationMinutes: number,
      topics: [{ title: string }]
    }
  ]
}
        │
        ▼
Creator reviews proposal UI
        │
  Accept / Edit / Regenerate
        │
        ▼
Save to SQLite
```

---

## 10. Open Questions (v2 planning)

1. **Multi-user creators** — when multiple teachers share a course, how are edits merged?
2. **Quiz / assessment** — should progress be purely manual checkboxes, or validated by a quiz?
3. **LMS integration** — export to Moodle/Canvas/SCORM?
4. **Learner notes** — can learners annotate topics with their own notes?
