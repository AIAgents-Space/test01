# Learning Course Agenda App — Browser Test Plan

**App URL:** http://localhost:3000  
**Browser:** Chromium (via Playwright)  
**Type:** Non-scripted exploratory verification

---

## T01 — Dashboard (Empty State)

**URL:** `/`

| Step | Action | Expected |
|---|---|---|
| 1 | Open `http://localhost:3000` | Page loads, heading "My Courses" visible |
| 2 | Check empty state | "No courses yet" message displayed |
| 3 | Verify "+ New Course" button | Button visible in top right, indigo colour |

---

## T02 — New Course: AI Generation Flow

**URL:** `/courses/new`

| Step | Action | Expected |
|---|---|---|
| 1 | Click "+ New Course" | Navigates to `/courses/new` |
| 2 | Leave fields empty, click "Generate" | Error: "Please enter a title and goal." |
| 3 | Enter title: "Introduction to Python" | Input accepts text |
| 4 | Enter goal: "Students will be able to write Python scripts to automate basic tasks" | Textarea accepts text |
| 5 | Set session count to 4 | Number input updates |
| 6 | Click "✨ Generate Course Structure" | Button shows "Generating...", spinner state |
| 7 | Wait for response | AI proposal appears with 4 sessions, each with 3-5 topics |
| 8 | Edit session title inline | Title updates in UI |
| 9 | Edit topic title inline | Topic title updates |
| 10 | Click "↻ Regenerate" | New proposal generated |
| 11 | Click "✓ Save Course" | Navigates to `/courses/[id]` editor |

---

## T03 — Course Dashboard (With Courses)

**URL:** `/`

| Step | Action | Expected |
|---|---|---|
| 1 | Navigate back to dashboard | Course appears in list |
| 2 | Verify course card | Title, goal excerpt, session count visible |
| 3 | Verify "Edit" and "Delete" buttons | Both visible |

---

## T04 — Agenda Editor

**URL:** `/courses/[id]`

| Step | Action | Expected |
|---|---|---|
| 1 | Open course from dashboard | Editor loads with all sessions collapsed |
| 2 | Click session header | Session expands, topics visible |
| 3 | Edit session title inline | Title saves on blur/change |
| 4 | Set session date | Date picker works |
| 5 | Edit session description | Saves inline |
| 6 | Edit topic title inline | Saves inline |
| 7 | Hover over topic | AI buttons appear (✨ Generate / ✨ Expand) |
| 8 | Click "✨ Generate" on topic | Shows "...", then content appears |
| 9 | Click "view" to expand content | Structured notes visible (Key Points, Explanation, Examples) |
| 10 | Click "✨ Expand" | Enriched content replaces original |
| 11 | Edit content textarea directly | Content is editable |
| 12 | Click "+ Add topic" | New topic "New Topic" appended |
| 13 | Hover new topic → click "✨ Suggest topics" on session | 3-5 new topics added |
| 14 | Click "✕" on a topic | Topic deleted without confirmation |
| 15 | Click "✕" on a session | Confirmation dialog → session deleted |
| 16 | Click "+ Add Session" (dashed button) | New session appended |
| 17 | Click "Invite Learners" link | Navigates to invite page |

---

## T05 — Invite Management

**URL:** `/courses/[id]/invite`

| Step | Action | Expected |
|---|---|---|
| 1 | Open invite page | Page loads, email input visible |
| 2 | Click "Invite" with empty email | Nothing sent (browser validation) |
| 3 | Enter "test@learner.com", click "Invite" | Green success box with invite link appears |
| 4 | Click "Copy" | Link copied to clipboard (no error) |
| 5 | Enter second email, press Enter | Second invite created |
| 6 | Invite list shows both entries | Email addresses listed with "Copy link" buttons |
| 7 | Click "Copy link" on existing invite | Copies link |
| 8 | Click "← Back to Course" | Returns to editor |

---

## T06 — Learner View

**URL:** `/learn/[token]`

| Step | Action | Expected |
|---|---|---|
| 1 | Open invite link in browser | Learner view loads, no login required |
| 2 | Progress bar visible | Shows 0% done |
| 3 | Course title and session list visible | All sessions listed |
| 4 | Session status icons correct | All show "○" (upcoming) |
| 5 | Click session to expand | Topics with checkboxes appear |
| 6 | Check one topic checkbox | Checkbox checked, progress bar updates |
| 7 | Check all topics in a session | Session icon changes to ✅ |
| 8 | Click "notes" button on topic with content | Structured notes expand below topic |
| 9 | Reload page | Progress persisted (checkboxes still checked) |
| 10 | Progress % reflects checked topics | Correct percentage shown |

---

## T07 — Error States

| Step | Action | Expected |
|---|---|---|
| 1 | Open `/learn/invalid-token` | "Invalid or expired invite link." message |
| 2 | Open `/courses/nonexistent-id` | Graceful empty state or error |
| 3 | Open `/courses/new` and submit without API key | Error message displayed |

---

## T08 — Responsive / Mobile

| Step | Action | Expected |
|---|---|---|
| 1 | Resize browser to 375px width | Layout still readable, no overflow |
| 2 | Dashboard on mobile | Cards stack vertically |
| 3 | Learner view on mobile | Progress bar and checkboxes usable |

---

## Pass Criteria

All T01–T07 tests pass. T08 has no critical breakage.

## Fail Criteria

Any of the following = fail:
- Console errors in any test
- Data not persisted after page reload
- AI buttons crash or return empty content
- Invite link leads to error page
- Progress % wrong after checking topics
