# StudySprint — Smart Study Planner

**Log what you studied. See where your time went. Close the week stronger.**

StudySprint is a no-login, local-first study planner built for the **IAIB 2026 hackathon**. You log a study session (date, subject, minutes, confidence 1–5), and StudySprint turns the last seven days into a clear picture: goal progress, time per subject, smart alerts, the subject that needs you most today, a focus timer, and a filterable history that you can edit in place. It is organised into three routed pages — **Overview**, **Sprint** and **Study log** — so each part of the planner gets a short, focused screen without losing your timer or data.

Everything is plain HTML, CSS and JavaScript. **No account, no backend, no cookies, no analytics, no CDN, no runtime dependencies.** Your data stays in your browser's `localStorage` and can be exported as a JSON backup at any time.

| | |
|---|---|
| **Live app** | https://kalp12265.github.io/studysprint/ |
| **Source code** | https://github.com/kalp12265/studysprint |
| **Demo video (2:58)** | [Watch on Google Drive](https://drive.google.com/file/d/1-cFNSl3yX7lpLazNGE4yqNu6trafx1Lr/view?usp=sharing) (anyone with the link) · [`docs/demo/studysprint-demo.mp4`](docs/demo/studysprint-demo.mp4) · [script & chapters](docs/DEMO_SCRIPT.md) |
| **Built by** | Kalp Jain · IAIB 2026 · deadline 19 December 2026, 11:59 PM IST |
| **License** | MIT |

![StudySprint dashboard on desktop](docs/screenshots/desktop-dashboard-top.png)

<p>
  <img src="docs/screenshots/mobile-dashboard.png" width="260" alt="StudySprint on a 390px phone">
  <img src="docs/screenshots/mobile-add-session.png" width="260" alt="Logging a session in the mobile bottom sheet">
  <img src="docs/screenshots/mobile-dashboard-science-logged.png" width="260" alt="Alerts after logging Science">
</p>

---

## Why StudySprint is different

- **Zero-friction and privacy-first.** Open the link or the file — the planner is ready. No sign-up wall, no email, no server holding your study history.
- **Alerts that behave like a coach, not a notification spammer.** Every alert is derived from the log and disappears or changes the moment the underlying fact changes. Log Science today and the Science alert becomes a positive “Science is fresh” message instead of silently vanishing.
- **Honest about intelligence.** “Today’s Focus” is labelled **Rule-based coach** everywhere in the UI. It explains its arithmetic (remaining gap ÷ 7, weakest subject, confidence, days since last studied). There is no fake AI in the product.
- **Warm editorial design, not a spreadsheet.** Bricolage Grotesque headlines, DM Sans body text, a paper-toned canvas, coral/teal/sun accents, page tabs for **Overview**, **Sprint** and **Study log**, a compact **fullscreen toggle** at the top-right of the header, just after *Log session*, and a layout engineered mobile-first for a 320px phone through to a 1440px laptop.
- **Thoughtful edge cases.** Whole-minute validation, a 24-hour daily cap across sessions, storage-blocked and corrupt-data recovery, Undo after delete, unsaved-state pill, day-rollover handling at midnight, `prefers-reduced-motion` support, and escaped user content.

---

## Quick start

No build step, no install (the project has zero runtime or dev dependencies).

### Option A — open the live app

<https://kalp12265.github.io/studysprint/>

The first visit loads fictional sample data seeded around **today** so the dashboard and both required alerts are populated immediately. Look for the **Sample data** pill; the first change you save switches it to **Saved locally**.

### Option B — run locally

```powershell
git clone https://github.com/kalp12265/studysprint.git
cd studysprint
npm start            # runs: python -m http.server 4173
# open http://localhost:4173/
```

`npx serve .` or any static file server works too. Opening `index.html` directly from disk also works because the app uses classic scripts (no ES modules, no `fetch`, no network calls).

### Run the tests

```powershell
npm test             # node --test → 44 unit tests, zero dependencies
```

Requires Node.js 18+ (developed and verified on Node 24.22.3).

### Watch the 2:58 demo video

[![StudySprint demo video title card](docs/demo/poster.jpg)](https://drive.google.com/file/d/1-cFNSl3yX7lpLazNGE4yqNu6trafx1Lr/view?usp=sharing)

**▶ [StudySprint — Smart Study Planner — IAIB 2026 Demo (2m58s).mp4](https://drive.google.com/file/d/1-cFNSl3yX7lpLazNGE4yqNu6trafx1Lr/view?usp=sharing)** — hosted on **Google Drive** with link sharing (*Anyone with the link → Viewer*). No Google sign-in is needed to watch or download.

- **Google Drive (submission link):** <https://drive.google.com/file/d/1-cFNSl3yX7lpLazNGE4yqNu6trafx1Lr/view?usp=sharing> — hosted with link sharing (*Anyone with the link → Viewer*); no Google sign-in is needed to watch or download. The 2:58 cut goes in place of the earlier version as a new version of the **same file ID**.
- **Direct download from Google Drive:** <https://drive.google.com/uc?export=download&id=1-cFNSl3yX7lpLazNGE4yqNu6trafx1Lr> (works without sign-in).
- **Local master in this repo:** [`docs/demo/studysprint-demo.mp4`](docs/demo/studysprint-demo.mp4) — 2:58.00, 1280×720, 30 fps constant frame rate, 5,340 frames, H.264 High + AAC-LC stereo, 31.2 MB, −16.1 LUFS.
- **Voice-over script, chapter timestamps, storyboard, honesty notes and production/tool disclosure:** [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md).
- Narrated with a human-sounding **ElevenLabs** voice generated by the project owner from the script, plus the app's own timer chime; no music. All sample data shown is fictional. The only fast-forwarded interaction is the focus timer at 1:36, labelled **“Timer fast-forwarded for this demo”** on screen; every other click, scroll, save, edit, delete, undo, filter, goal change, export and clear is the real app responding in real time.
- Recorded on the current three-page app (**Overview / Sprint / Study log**), including the live timer dot across pages, the fullscreen toggle in the header and the mobile bottom-sheet planner. The Python shown in the “Under the hood” scene is dev/test tooling only — the app itself ships as plain HTML, CSS and JavaScript.

| Time | Chapter |
|---|---|
| 0:00 | Title — Know where your study time went |
| 0:02 | Hook — “Another checklist” vs a planner that shows where the time went |
| 0:15 | Overview — weekly goal, subject chart, three live alerts, Today's Focus |
| 0:35 | Act on the alert — log 30 min of Science, watch alerts, totals and chart react |
| 0:54 | Study log — edit in place, delete confirmation, one-tap Undo, filters, backwards-range guard |
| 1:14 | Goals & coach — 3 h target met (100% + confetti), then 4 h shows the 87% gap |
| 1:36 | Sprint — focus timer from Today's Focus, live dot across pages, one-tap log, Revision Radar |
| 1:57 | On a 390 px phone — bottom sheets, stacked cards, export JSON, clear & start fresh |
| 2:15 | Under the hood — plain web tech, five zeros, localStorage, escaped input, offline |
| 2:36 | Roadmap & CTA — free local core today; Pro sync + AI coach and opt-in institution tier labelled roadmap |

---

## Feature tour

- **Three pages, no reload friction:** the header tab bar switches between **Overview** (`#/overview`: weekly goal, smart alerts, Today’s Focus, time by subject), **Sprint** (`#/sprint`: study rhythm and exam countdown, focus timer, Revision Radar) and **Study log** (`#/log`: filters and the editable session history). Each page has its own URL, document title and heading; browser back/forward, refresh and deep links all restore the right page. The active tab is marked with `aria-current="page"`, page changes are announced to screen readers, and changing pages scrolls to the top. The focus timer and all data live in one document, so a running timer keeps counting while you browse Overview or the Study log — its tab shows a small live dot, and choosing *Start focus timer* from Today’s Focus jumps straight to the Sprint page and moves focus to the timer control. Unknown hashes fall back to Overview, and older anchors such as `#historyCard` are redirected to their page.
- **Fullscreen toggle:** a borderless icon button at the top-right of the header, just after *Log session*, uses slanted diagonal arrows to enter native fullscreen (Fullscreen API) and switches them inward to exit it again. Its icon, tooltip, `aria-label` and `aria-pressed` state stay in sync with the browser, including when fullscreen is exited with Esc; unsupported or blocked requests show an explanatory toast instead of failing silently.

### 1. Log a study session

- **Fields:** Date, Subject, Minutes, Confidence (1–5). The brief's four required fields, nothing hidden.
- **Fast entry:** Today / Yesterday date chips, 25m / 45m / 60m minute chips, subject chips for common subjects, subject autocomplete from your own history, and confidence buttons labelled *Lost · Shaky · Fair · Solid · Ace*.
- **Validation with specific inline messages:**
  - Date: real calendar date, not in the future, within the last 365 days.
  - Subject: required after trimming, whitespace collapsed, canonicalised (e.g. `science` → `Science`), max 40 characters.
  - Minutes: whole number, 1–1440, and the combined minutes for that day across all sessions cannot exceed 1,440 (24 hours).
  - Confidence: whole number, 1–5.
- **On desktop:** centred modal. **On phones:** native-feeling bottom sheet with a sticky action bar.
- Saving updates every dashboard card and the history instantly, persists to `localStorage`, and shows a confirmation toast after the sheet closes.

<p>
  <img src="docs/screenshots/mobile-add-session.png" width="300" alt="Add session bottom sheet">
  <img src="docs/screenshots/desktop-data-dialog.png" width="560" alt="Private by design data dialog">
</p>

### 2. Smart dashboard — three pages, seven cards

| Page | Card | What it shows | How it is computed |
|---|---|---|---|
| **Overview** | **Weekly goal** | Total hours in the rolling 7 days, editable goal, % ring, progress bar, remaining time | Window = today + previous 6 calendar days. Progress stays ≤ 99% until the target is actually met, then jumps to 100%. Goal accepts 0.5–168 hours. |
| **Overview** | **Smart alerts** | Science alert, weekly shortfall alert, weakest-subject confidence alert | All three are derived live from the current log (rules below). |
| **Overview** | **Today’s Focus** | One concrete action for today with a suggested number of minutes and reasons | Rule-based coach: target is the weakest subject; minutes = remaining weekly gap ÷ 7, rounded up to 5, min 15, max 180. |
| **Overview** | **Where time went** | Horizontal bar chart of minutes per subject in the last 7 days | Shares of the rolling 7-day total, deterministic subject colours (Science teal, Maths coral, English amber, Computer Science blue, etc.). |
| **Sprint** | **Consistency** | 7-day strip, streak, next-exam countdown | 7-day strip uses daily totals; streak counts consecutive study days ending today (or yesterday if today is not logged yet); exam countdown is editable. |
| **Sprint** | **Focus timer** | 25 / 45 / 60-minute timer with subject picker, pause/resume, reset, completion chime | Timestamp-based, so it stays accurate while the tab is in the background and keeps running when you switch pages. Completion does **not** log automatically — you choose a confidence rating and click **Log completed session**. |
| **Sprint** | **Revision Radar** | Up to four subjects to revisit | Flags subjects with no session in 3+ days, not logged yet, or average confidence below 2.5, ranked by a quiet + confidence score. |

![Desktop dashboard, full page](docs/screenshots/desktop-dashboard-full.png)

<p>
  <img src="docs/screenshots/desktop-sprint.png" width="560" alt="Sprint page with consistency, focus timer and Revision Radar">
  <img src="docs/screenshots/desktop-study-log.png" width="560" alt="Study log page with searchable session history">
</p>

### 3. Smart alerts — exact behaviour

The dashboard always shows three live alerts, in this order:

1. **Science alert (date-based, exact text required by the brief)**
   - Active when you have **never logged Science** or the most recent Science session was **3 or more calendar days ago**.
   - Title is exactly: **“You haven’t studied Science for 3 days. Time to revise it!”** with an action **Log Science** that opens the session form pre-filled with `Science` and today’s date.
   - When a Science session exists within the last **0–2 days**, the alert clears and is replaced by a positive green message, e.g. **“Science is fresh — you studied it today. Keep it up!”** (or yesterday / 2 days ago variants). If that recent session is deleted, the original alert returns. If you have never logged Science at all, the alert is still active with supporting text “No Science session logged yet — one session clears this.”
2. **Weekly shortfall alert (date-based, exact text pattern required by the brief)**
   - While the rolling 7-day total is below the goal, the title is exactly **“You’re 7 hours short of this week’s target.”** for the sample data, and re-computes immediately as `You’re <gap> short of this week’s target.` (e.g. “You’re 6 hours 40 minutes short of this week’s target.”).
   - When the goal is met, it becomes a green **“Weekly target hit — and then some!”** (or “Weekly target hit. Nice work!”) alert.
3. **Weakest-subject confidence signal**
   - **“Science is your lowest-confidence subject at 2.0/5.”** (or “Confidence is strong — Maths is your lowest at 4.0/5.” when every subject averages ≥ 4.0), with a **Log Science** shortcut. With no sessions: “No confidence signals yet.”

All alert text changes are driven by `js/logic.js` and covered by unit tests, including adding and deleting a recent Science session.

### 4. Saved history, edit, delete, undo, filter

- **Newest first**, persisted across reloads, with the count badge (`11 sessions` or `3 of 12` while filtering).
- **Edit** any session in the same form (pre-filled, `Save changes`), re-validated with the 24-hour daily cap excluding the session being edited. Dashboard and alerts update instantly.
- **Delete** asks for confirmation, removes the session, updates everything, then offers an **Undo** action in the toast for seven seconds. Focus moves to the history heading for keyboard/screen-reader users.
- **Filter panel:** search by subject text (case-insensitive), filter by subject, filter by From/To dates, and a **Last 7 days** toggle that fills the rolling window. If From is after To, a notice explains the backwards range instead of showing misleading results. Empty history and empty filter results have their own messages and a clear-filters action.
- On phone widths the table becomes stacked cards showing date, subject, minutes, confidence and actions.

![History filters on desktop](docs/screenshots/desktop-history-filters.png)

### 5. Focus timer + log on complete

- Presets **25m / 45m / 60m**, subject picker, Start focus, Pause / Resume, Reset.
- The circular ring shows remaining time; the timer is based on an end timestamp (`Date.now()`), not a drifting counter.
- Starting from **Today’s Focus → Start focus timer** picks the nearest preset and the recommended subject. If a timer is already running/paused, StudySprint says so and scrolls to the timer instead of creating a second one.
- When the countdown ends, the timer plays a short Web Audio chime (when audio is available) and switches to a completed state: pick confidence 1–5 and click **Log completed session** to add today’s session, or **Reset timer**.
- The completed session is validated by the same rules as manual entry (including the daily 1,440-minute cap).

![Focus timer completed state](docs/screenshots/desktop-timer-complete.png)

### 6. Exam countdown, streak, and 7-day strip

- Add, edit, or remove one exam countdown (name up to 40 characters, date today or later). It appears in the Consistency card with a days-to-go label.
- The 7-day strip shows one bar per day of the rolling week, highlighting today.
- The streak shows consecutive days studied; if you haven't logged today yet, it warns that the streak is on the line.

### 7. Private by design: export, sample data, clear everything

The header pill opens the **Private by design** dialog:

- **Export a backup** downloads `studysprint-backup-YYYY-MM-DD.json` containing `{ app, schemaVersion, exportedAt, data }`.
- **Load sample data** replaces the current log with the fictional demo state (asks first).
- **Clear everything** resets to a blank planner with a 10-hour goal (asks first; explicitly cannot be undone).

The dialog also always shows the real storage state: *Sample data is loaded…*, *Saved in this browser only — N sessions stored…*, or a warning when storage is unavailable.

<p>
  <img src="docs/screenshots/mobile-dashboard.png" width="270" alt="Mobile dashboard top">
  <img src="docs/screenshots/mobile-focus-chart.png" width="270" alt="Mobile Today's Focus and chart">
  <img src="docs/screenshots/mobile-data-dialog.png" width="270" alt="Mobile data dialog">
</p>

---

## The rules behind the dashboard

Every calculation lives in `js/logic.js` (pure functions, no DOM) and is unit-tested in `tests/logic.test.js`.

### Dates and the “week”

- Dates are stored as **local calendar keys** `YYYY-MM-DD` (never UTC ISO strings), so a session logged at 11:30 PM stays on that day.
- **Week / last 7 days** means a rolling window: **today plus the previous 6 calendar days**, inclusive. For 19 Dec 2026 that is 13–19 Dec 2026. Sessions in the future or older than day − 6 do not count.
- A session's date must be a real calendar date (leap days handled), not in the future, and not more than **365 days** old.
- The app re-checks the date every 30 seconds and when the tab regains focus or visibility. If midnight passed while the tab was open, `todayKey` rolls forward, the active “Last 7 days” filter shifts to the new window, and the dashboard re-renders.

### Weekly goal and progress

- Goal: number of hours between **0.5 and 168**, rounded to 2 decimals. Default is **10 hours**.
- `totalMinutes` = sum of minutes in the rolling 7-day window.
- `remainingMinutes = max(0, goalMinutes − totalMinutes)`.
- `goalMet = totalMinutes >= goalMinutes`.
- `percent = goalMet ? 100 : min(99, floor(totalMinutes / goalMinutes × 100))`. The ring never shows 100% before the target is actually reached. (If the goal is met, the bar shows 100%.)
- Shortfall message: `You’re ${formatGapPhrase(remainingMinutes)} short of this week’s target.` where whole hours read as `7 hours`, whole minutes as `40 minutes`, and mixed values as `6 hours 40 minutes`.
- When an add/edit/goal change flips the week from below target to met, StudySprint shows confetti (unless reduced motion is requested) and a celebration toast.

### Weakest subject

- Average confidence is computed **across all sessions for that subject** (all-time, not just the last 7 days).
- The weakest subject has the **lowest average confidence**.
- Tie-breakers, in order: fewer minutes in the last 7 days → fewer total minutes → alphabetical name.
- The UI always labels it as an average, e.g. “Science is your lowest-confidence subject at 2.0/5.”

### Today’s Focus (rule-based coach)

1. If there are no sessions: title “Your first focus starts with one log.” and a pointer to add a session.
2. Otherwise the subject is the weakest subject.
3. If the weekly goal is not met: `suggestedMinutes = clamp(15, 180, ceil((remainingMinutes / 7) / 5) × 5)`, title `Give <Subject> N minutes today.`, and the explanation shows the daily pace needed for the remaining 7 days.
4. If the goal is already met: suggest 25 minutes of the weakest subject — “Protect your lead: review <Subject> for 25 minutes.”
5. Reasons shown as chips: average confidence, last studied today/yesterday/N days ago.

No randomness, no network calls, no AI model in the runtime.

### Revision Radar

- Includes subjects with no session yet, subjects last studied **3 or more days ago**, and subjects with average confidence **below 2.5**.
- Science is always considered, so the radar stays consistent with the Science alert even if Science has never been logged (shown as “Not logged yet”).
- Ranked by `min(daysSince, 14) × 1.5 + (5 − avgConfidence) × 2`, capped at four entries.

### History filters

- Query is a case-insensitive substring match on the canonical subject name.
- Subject filter compares canonical subject keys.
- From and To are inclusive; if From > To the result is an invalid-range notice, not a false “no sessions” message.
- “Last 7 days” toggles the exact rolling window into the From/To inputs (active state shown with `aria-pressed`).

---

## Sample data

The sample data is **fictional**, generated relative to today when first loaded or when you click **Load sample data**. It is designed so that both required alerts appear immediately on first open:

| Days ago | Subject | Minutes | Confidence |
|---:|---|---:|---:|
| 0 (today) | Maths | 45 | 3 |
| 1 | English | 30 | 4 |
| 2 | Maths | 25 | 3 |
| 3 | Science | 25 | 2 |
| 4 | Computer Science | 30 | 4 |
| 5 | English | 25 | 5 |
| 8 | Science | 40 | 2 |
| 10 | Computer Science | 50 | 3 |
| 12 | History | 40 | 4 |
| 14 | Science | 30 | 2 |
| 15 | Maths | 50 | 2 |

Resulting initial state:

- Rolling 7 days: **3h 00m** (180 min) against a **10h** goal → **30%** and **“You’re 7 hours short of this week’s target.”**
- Science: last studied **3 days ago**, average confidence **2.0/5**, 3 sessions → **“You haven’t studied Science for 3 days. Time to revise it!”** and “Science is your lowest-confidence subject at 2.0/5.”
- Weakest subject: Science (2.0) → Today’s Focus: **“Give Science 60 minutes today.”**
- Time per subject in window: Maths 1h 10m (39%), English 55m (31%), Computer Science 30m (17%), Science 25m (14%).
- Streak: **6-day streak** (today plus the previous 5 days).
- Exam countdown: “Mid-term exams” in **12 days**.
- Revision Radar: Science (quiet 3 days, low confidence), Computer Science (quiet 4 days), History (quiet 12 days).

The **Sample data** pill (coral dot) tells you the log is still the untouched demo. As soon as you add, edit, delete, change the goal, or change the exam, the pill switches to **Saved locally** and the demo flag is cleared in storage. Editing any session also turns it out of demo mode. **Load sample data** restores the demo flag.

---

## Validation reference

| Input | Rule | Example error |
|---|---|---|
| Study date | Real `YYYY-MM-DD`, not future, ≥ today − 365 days | “Study date can’t be in the future.” / “Pick a date within the last year.” |
| Subject | Required, trimmed, whitespace collapsed, ≤ 40 chars, canonical case | “Add the subject you studied.” / “Keep the subject under 40 characters.” |
| Minutes | Whole number 1–1440; day total (including other sessions that day) ≤ 1440 | “Use whole minutes only.” / “That would make 24 hr 5 min in one day. Keep each day to 24 hours or less.” |
| Confidence | Whole number 1–5 | “Rate your confidence from 1 to 5.” |
| Weekly goal | Number 0.5–168 hours, rounded to 2 decimals | “Set a goal between 0.5 and 168 hours a week.” |
| Exam name | Required, trimmed, ≤ 40 chars | “Give the exam a name.” |
| Exam date | Real date, today or later | “Exam date can’t be in the past.” |

Editing a session excludes that session's old minutes from the daily cap before checking. Forms clear a field's error as soon as you edit that field; all errors are announced with `aria-invalid` and inline text.

---

## Privacy and technical architecture

- **Static routed multi-page app:** `index.html` + `styles.css` + three classic scripts. One document hosts three hash-routed pages (`#/overview`, `#/sprint`, `#/log`) with per-page titles, deep links, back/forward support, and canonical redirects for unknown or legacy hashes. Works from GitHub Pages, any static host, or `file://` (no server rewrites needed).
- **No network at runtime:** no API calls, no fonts from a CDN, no analytics, no cookies, no server, no login. Fonts are bundled locally in `assets/fonts` with their SIL Open Font License files.
- **Persistence:** one `localStorage` key, `studysprint.v1`, holding `{ version, sessions, settings: { weeklyGoalHours, exam }, meta: { isDemo, seededOn } }`.
- **Storage failure handling:**
  - If `localStorage` throws on access (blocked/private mode): the app still runs fully in memory, shows a visible notice (“Browser storage is blocked…”), sets the header pill to **Not saved**, and labels saves with “for this tab only”.
  - If `setItem` throws while saving (quota/private mode): the same “Not saved” state and notice appear; the in-memory change is still shown for the session.
  - If stored JSON is corrupt or has an unsupported shape: the app loads sample data with a warning notice instead of crashing. Loaded sessions are sanitised field by field; duplicate/missing IDs get fresh IDs.
- **Day rollover:** checked every 30 seconds, on `focus`, `visibilitychange`, and before mutations, so stats and the “Last 7 days” filter track the calendar.
- **Security:** all user-entered strings (subject, exam name, filter text) are HTML-escaped before rendering; no `eval`, no inline event handlers, no dynamic script. Automated checks confirm an `<img onerror>` payload in a subject never executes.
- **Accessibility:** semantic landmarks and headings, skip link, page-tab `aria-current="page"`, route-change live announcements, labelled inputs, `aria-pressed` chips, `aria-invalid` + inline errors, native `<dialog>` for focus containment and Escape-to-close, live-region toasts, visible focus rings, `prefers-reduced-motion` disables confetti and transitions, and body scroll locking while dialogs are open.
- **Responsive:** verified from **320px** to **1440px** with no horizontal overflow. Mobile gets a fixed **Log session** button, stacked session cards, a bottom-sheet form, and two-column card grid on tablets.

### Project structure

```
.
├── index.html                  # semantic markup, dialogs, script tags
├── styles.css                  # complete design system + responsive rules
├── js/
│   ├── logic.js                # pure UMD logic engine (dates, validation, stats, alerts, focus, radar, filtering)
│   ├── store.js                # localStorage load/save, sanitising, sample/empty state, export payload
│   └── app.js                  # UI controller: routing, rendering, events, dialogs, timer, toast, confetti, boot
├── assets/
│   ├── favicon.svg
│   └── fonts/                  # Bricolage Grotesque + DM Sans woff2 subsets + OFL licences
├── tests/
│   ├── logic.test.js           # 34 unit tests
│   ├── store.test.js           # 10 unit tests
│   └── e2e_browser.py          # 15-scenario Playwright end-to-end suite (local or live URL)
├── scripts/
│   └── capture_screenshots.py  # reproducible Playwright screenshot script
├── docs/
│   ├── screenshots/            # desktop + mobile captures from the running app
│   ├── demo/
│   │   ├── studysprint-demo.mp4  # final 2:58.00 demo video (1280x720, 30 fps, narrated)
│   │   └── poster.jpg            # video poster frame used above
│   └── DEMO_SCRIPT.md          # voice-over script, chapters, storyboard, video tools disclosure
├── .github/workflows/
│   ├── tests.yml               # npm test on push / PR
│   └── pages.yml               # test + deploy static site to GitHub Pages
├── package.json                # test + start scripts; no dependencies
├── LICENSE                     # MIT
└── README.md
```

### Design system

- **Canvas:** paper `#f3eee3`, surface `#fffdf7`, ink `#132b25`.
- **Accents:** coral `#f25f45` / `#ef6a52`, teal `#1f9a82`, sun `#f4be3f`.
- **Type:** Bricolage Grotesque (display, variable weight) and DM Sans (body), both bundled as Latin `woff2` subsets under the SIL Open Font License 1.1.
- **Subject colours (deterministic):** Science teal, Maths coral, English amber, Computer Science blue, Physics violet, Chemistry green, Biology rose, History terracotta, Geography cyan, Economics olive, Hindi orange, Social Science indigo, and a hashed palette for custom subjects.

---

## Testing and QA

### Unit tests — 44 passing

```powershell
npm test
# tests 44 · pass 44 · fail 0
```

`tests/logic.test.js` (34 tests) covers date keys and leap years, `addDays`/`diffDays`, date formatting, session validation (blank/malformed/boundary/future/too old/subject length/daily cap/edit exclusion), goal validation, exam validation, rolling 7-day window boundaries, goal progress below 100% until met, shortfall wording, weakest subject and tie-breakers, subject chart breakdown, Revision Radar, Science alert at 0/2/3/5 days and with no Science, alert clearing when recent Science is added and returning when removed, Today’s Focus suggestions (empty, gap, capped, goal met), 7-day strip, streak (today, yesterday at risk, gap), exam countdown, newest-first sorting, and filters (query, subject, date range, invalid range).

`tests/store.test.js` (10 tests) covers sample state (11 sessions, 3h in window, Science day −3, exam today + 12, all dates relative to today), empty state, loading first run vs saved state, normalising dirty/corrupt payloads (invalid sessions dropped, unknown goal defaulted, IDs deduplicated), blocked storage fallbacks, `saveState` success/failure, and export payload shape.

### Browser E2E — 15 scenarios passing locally and on the live URL

`tests/e2e_browser.py` is the committed end-to-end suite (Python + Playwright driving Chrome). It passed **15/15 scenarios** against the live GitHub Pages app on 20 Dec 2026, as well as against the local server, with no console or page errors:

```powershell
pip install playwright        # one-time dev dependency; uses your installed Google Chrome
npm start                     # optional local server at http://127.0.0.1:4173/
python tests/e2e_browser.py   # defaults to http://127.0.0.1:4173/
# or point it at the live site:
$env:STUDYSPRINT_URL = "https://kalp12265.github.io/studysprint/"
python tests/e2e_browser.py
```

The suite uses a fresh, empty browser context per scenario (no stored data, no cookies — the automated equivalent of an incognito window) and covers:

1. Initial sample dashboard: both required alert titles, third confidence alert, supporting “3 days ago” text, 11 rows, chart with 4 bars, radar with 3 entries, exam in 12 days, sample state persisted.
2. Alert action → add form pre-filled with Science/today → blank submit shows required errors → valid 20 min @ confidence 2 → Science alert swaps to “fresh”, shortfall becomes “6 hours 40 minutes”, chart and total update, demo flag cleared; **reload persists** everything.
3. Edit that session to 30 min @ confidence 4 → title/confidence/percent/chart/shortfall all update.
4. Delete: cancel keeps the row; confirm deletes and brings the Science alert back; **Undo** restores the row and fresh alert; deleting again returns the active alert.
5. Validation: missing subject/minutes/confidence messages, future date, 41-character subject, decimal minutes, too-old date, 1,441 minutes, cumulative daily cap; quick chips (subject/minutes/yesterday) work; saving Science yesterday 25 min clears the alert to “last studied yesterday”.
6. Goal dialog: empty, 0.2, and 200 rejected; quick chip sets 6h; totals/shortfall update; lowering the goal below current hours triggers the completion state, 100%, celebration toast, and goal-met alert; restoring 10h restores the shortfall.
7. History filters: search, subject select, empty-filter state with clear action, Clear button, Last 7 days toggle on/off, backwards range notice and invalid-range empty state.
8. Focus timer: preset 45m and subject Maths, start, locked controls while running, ticking, pause freezes and Resume label, reset, restart, fast-forward to completion, complete state, confidence 4, log adds the session with confidence and resets the timer, “Log it instead” prefill, Start focus timer from Today’s Focus and the already-in-progress guard.
9. Exam countdown: prefill, remove button visibility, invalid name/past date, update to 20 days, remove with confirm, add again from empty state.
10. XSS: subject `<img src=x onerror=…>` is rendered as text, no image is injected, no script runs.
11. Export: triggers download `studysprint-backup-YYYY-MM-DD.json` with correct metadata and 14 sessions, updates dialog status.
12. Load sample restores 11 rows, sample pill, both required alerts, 30% goal, exam, and resets filters. Clear everything produces all empty states (0 sessions, 0%, “You’re 10 hours short…”, empty chart/focus/radar/exam, 0 streak). First log from empty history gives 10% progress, 1h total chart, and a one-subject radar.
13. Fullscreen toggle: top-right button follows *Log session*, aligned beside it; initial "Enter fullscreen" label; click enters native fullscreen, swaps to the inward slanted arrows, label and `aria-pressed`; clicking again exits and restores the initial state.
14. Page routing: default `#/overview` canonical hash; tabs switch pages with per-page titles, `aria-current="page"` and a polite announcer; a running focus timer keeps ticking across **Overview** ↔ **Sprint** with a live nav dot, and resets cleanly; *Start focus timer* on Today’s Focus jumps to **Sprint** and moves focus to the timer control; browser back/forward restore pages; skip link keeps the route and focuses `main`; brand returns to Overview at the top; deep-link refresh on `#/log` restores the Study log page; unknown hashes fall back to Overview and canonicalise; 320px mobile tabs fit with 44px targets and no overflow.
15. Storage-blocked contexts: `localStorage` getter throws (in-memory mode, add works for the tab, toast says “this tab only”, reload loses it); `setItem` throws (sample shown, “Not saved”); corrupt stored JSON recovers with sample data and a warning notice.

Layout checks at **320, 360, 390, 768, 1024, and 1440px** confirmed `scrollWidth === innerWidth` (no horizontal overflow) and the mobile add dialog stays inside the viewport with internal scrolling. The **live GitHub Pages URL** is verified in a fresh incognito-style browser context on a 390px phone viewport and on desktop.

### Reproduce the screenshots

```powershell
# terminal 1
npm start
# terminal 2
python scripts/capture_screenshots.py   # requires: pip install playwright
```

The 16 images in `docs/screenshots/` were produced this way on 20 Dec 2026.

---

## Tools, libraries and AI disclosure

The brief asks for full disclosure of every tool, library, and AI help used. Here is the complete list.

| Tool / resource | How it was used |
|---|---|
| **OpenCode** (agent harness) + **DeepSeek V4.1 Flash** (AI coding model, via OpenCode) | AI assistant used for planning, writing and refactoring the HTML/CSS/JS, unit tests, documentation, demo script, and debugging. All code was reviewed and verified by automated tests described above. |
| **OpenCode browse** | Used in the owner's own signed-in Chrome (after the owner connected it) to create the public GitHub repository, enable GitHub Pages, upload the original demo video to the owner's **Google Drive** and set its link sharing to *Anyone with the link → Viewer*. The same video was also uploaded to YouTube as an unlisted backup. The 2:58 cut was later uploaded in place by the owner in Chrome (same Drive file ID). Not part of the app; no credentials are stored in the repository. |
| **GitHub CLI (`gh`)** | Enabled the GitHub Pages workflow build type and checked workflow runs/results. Not part of the app. |
| **Vanilla HTML5, CSS3, JavaScript (ES2017+)** | The entire runtime. No frameworks, no build tools, no bundler. |
| **Web platform APIs** | `localStorage`, `<dialog>`, History API (`pushState`/`replaceState`) for hash-routed pages, Web Audio API (optional timer chime), Blob/URL (JSON export download), `Intl`/`toLocaleString` only via built-in methods, CSS custom properties, `prefers-reduced-motion`. |
| **Bricolage Grotesque** and **DM Sans** | Bundled locally as woff2 subsets. Both are licensed under the **SIL Open Font License 1.1**; license texts are in `assets/fonts/BricolageGrotesque-OFL.txt` and `assets/fonts/DMSans-OFL.txt`. |
| **Node.js 24** built-in test runner (`node --test`) | Runs the 44 unit tests. Node.js is a dev tool only; not required to use the app. |
| **Python 3.12 + Playwright + Google Chrome** | Dev/QA tools only; not required to use the app. Used for: the committed end-to-end suite (`tests/e2e_browser.py`, local and live), responsive overflow checks, `scripts/capture_screenshots.py`, and screen-recording the real app in headless/headed Chrome for the demo video (desktop scenes at 25 fps VP9, then resampled to 30 fps; the phone scene at 390×844, composited into the phone frame). |
| **ElevenLabs (text-to-speech)** | The demo's voice-over. The project owner generated the narration from the delivered script in ElevenLabs; no stock footage or music is used. Word-level timestamps came from **faster-whisper** (small model) on the rendered audio and drove every cursor move, scroll and click in the recordings. |
| **FFmpeg 9.0.2** | Used outside the app to produce the demo video: timing, trimming, 25→30 fps resampling, BT.709 colour conversion, phone compositing, loudness normalisation (EBU R128 `loudnorm` + limiter), H.264/AAC encoding and muxing. |
| **Pillow + numpy (Python)** | Used outside the app for the video's title, chapter, roadmap and “under the hood” artwork frames, phone-frame compositing, and audio level QA. |
| **GitHub** | Public source repository and GitHub Pages static hosting. |
| **Google Drive** | Hosts the 2:58 demo video for the submission link (*Anyone with the link → Viewer*; no sign-in needed to watch or download). The new cut is stored in place of the earlier 2:38 version under the same file ID, so the submitted URL stays the same. |
| **YouTube (unlisted)** | Optional mirror; it may still show an earlier cut — the Google Drive file above is the submission link and always has the current video. |
| **Sample data** | All names, sessions, confidence scores and the exam are fictional and generated relative to the current date. No real student data was used. |

**What is NOT used:** no runtime AI/LLM API, no backend, no database, no authentication provider, no analytics (Google Analytics, Plausible, etc.), no cookies, no advertising pixels, no external CDN scripts/styles/fonts, no tracking libraries, no music or stock footage in the video. Today’s Focus is explicitly rule-based and labelled as such; “AI coach” appears only as a future Pro roadmap item.

**Video production helpers:** the scene-recording and assembly scripts for the demo video were authoring-time helpers kept outside the repository (they embedded machine-specific temporary paths). Their pipeline, timing, tools and narration are documented in full in [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md).

**Secrets:** the public repository contains no API keys, tokens, or credentials. No `.env` file is used or committed.

---

## Honest limitations

- **Local to one browser profile.** Data is stored in `localStorage`, so it does not sync between phone and laptop, and clearing site data / switching browsers starts fresh. Export a JSON backup first. There is no import/restore UI yet (export is provided; import is on the roadmap).
- **No encryption at rest.** Anyone with access to the unlocked device and browser profile can read the stored log. It is a privacy-first local tool, not a secure vault. Fictional sample data only; don't enter sensitive personal details.
- **Week is rolling, not calendar-week.** “Last 7 days” means today + previous 6 days, which is what both required alerts are defined against.
- **Focus timer needs the tab open.** It tracks real elapsed time via timestamps and catches up if the tab was in the background or throttled, but it cannot fire a system notification if the tab is closed. Logging is manual by design (you confirm confidence after finishing).
- **Light theme only.** The design system is tuned for a warm paper look; a dark theme is roadmapped.
- **Goal progress for fractional goals** is rounded to 2 decimals and the ring floors the percentage until the goal is met, so it deliberately stays below 100% until you actually cross the target.
- **Imported/legacy data** is sanitised on load; unsupported schema versions fall back to sample data with a notice.

---

## Business model and roadmap

StudySprint is designed as the top of a **privacy-first study companion** funnel: a genuinely free, no-signup local app that earns trust first, then layers optional paid value for students who want sync and coaching, and an opt-in analytics tier for institutions.

### Who it is for

- **Students (Class 9–12, university, competitive-exam prep)** who already log study time somewhere and want feedback without sharing credentials or installing a heavy app.
- **Parents/mentors** who want visibility without surveillance — the student owns their data and chooses what to export or share.
- **Schools and coaching centres** who want study-skills support without building or buying a data-hungry LMS.

### Revenue layers

| Tier | Price target | What is included | Why it is attractive |
|---|---|---|---|
| **Free (local)** | ₹0 / $0 | Everything live today: logging, dashboard, alerts, Today’s Focus, focus timer, Revision Radar, exam countdown, history, export, sample data. No login. | Zero acquisition friction and a clean privacy story; shares well by word of mouth. |
| **StudySprint Pro** | ~₹99–149/month or $2.99/month (annual discount) | End-to-end encrypted cloud backup and sync across phone + laptop, JSON import/restore, week-over-week trends, smart reminders (opt-in notifications), and an **AI coach** that builds a personalised revision plan from the student's own log, with explainable suggestions and clear "AI" labelling. | Students already trust the local app and their own log; paying removes the "lost my data / use it on two devices" gap while keeping privacy-first defaults. |
| **StudySprint for Institutions** | Per-student annual licence or school plan | A consent-based admin dashboard with **aggregate** trends (subject-level time and confidence patterns, goal-completion rates), group challenges, and report exports. Individual logs are private by default; students opt in to share. | Schools want study-habit insights but are increasingly wary of surveillance-heavy platforms. Aggregate-by-default, consent-first analytics is a defensible wedge. |
| **Optional add-on** | One-time / gifting | Exam-season packs (e.g., a timed 30-day revision sprint template, print/PDF weekly report). | Seasonal monetisation that follows student demand around exam dates. |

### Go-to-market

1. **Launch on hackathon + student communities:** post the live link and short demo video to r/studytips, r/GetStudying, student Discords, and WhatsApp study groups; the no-login promise lowers click-to-try friction to zero.
2. **Micro-creator partnerships:** 30–60 second demo clips with study-grammar creators showing the Science alert clearing after one log entry.
3. **Referral by export:** sample data + export are built for sharing; invite-a-friend unlocks Pro trial days.
4. **School pilots:** run 4-week study-skills workshops with one class per school using free tier; upsell the institution tier based on anonymised improvement metrics.

### Roadmap

| Phase | Timeline | Scope |
|---|---|---|
| **Phase 0 — Hackathon build (now)** | Dec 2026 | Local-first planner, all six mandatory features, smart alerts, Today’s Focus, focus timer, Revision Radar, exam countdown, export JSON, docs, tests, live link. |
| **Phase 1 — Polish & install** | Jan 2027 | Import/restore JSON, optional PWA install + offline cache, dark theme, keyboard-shortcuts, accessibility audit with screen readers, more languages (Hindi UI first). |
| **Phase 2 — Pro sync** | Q1 2027 | Optional account with end-to-end encrypted sync (client-side encryption keys; server never sees plaintext study logs), cross-device backup, week-over-week trends, opt-in reminders. |
| **Phase 3 — AI coach** | Q2 2027 | Explicitly labelled AI coach that turns the student's own log into a weekly study plan and explains its reasoning; user can turn it off and keep the rule-based coach. |
| **Phase 4 — Institution tier** | Q2–Q3 2027 | Consent-based aggregate dashboards, group goals, exportable reports; strict privacy review and data-processing agreements for schools. |

### Key metrics

- **Activation:** fraction of new visitors who log a first session or edit a goal within 5 minutes.
- **Habit:** weekly active retention, median logged days per week, and share of users who clear the Science alert (a direct habit loop).
- **Value:** goal-completion rate, Today’s Focus clicks, focus timer completions logged.
- **Conversion:** free → Pro conversion after cross-device sync becomes available; school pilot to paid conversion.
- **Trust guardrail:** zero third-party requests on the free tier; zero unconsented individual data visible to institutions.

---

## Deployment

The app is a static site at the repository root. The repository includes:

- `.github/workflows/tests.yml` — runs `npm test` on every push and pull request.
- `.github/workflows/pages.yml` — runs tests, uploads the repository root as a Pages artifact, and deploys it to GitHub Pages on every push to `main`.

**GitHub Pages is already enabled for this repository** with **Source → GitHub Actions** (`gh api -X POST repos/kalp12265/studysprint/pages -f build_type=workflow`), and both workflows have passed on `main`. Every push to `main` re-runs the tests, re-uploads the repository root as the Pages artifact and redeploys <https://kalp12265.github.io/studysprint/>. The site is kept live until **27 December 2026**.

To enable Pages on a fork: open **Settings → Pages** and set **Source** to **GitHub Actions** (or run `gh api -X POST repos/<owner>/<repo>/pages -f build_type=workflow`), then push to `main`.

If you prefer branch-based deploys instead, set **Source → Deploy from a branch → `main` / `/ (root)`** and delete `pages.yml`; no build step is required either way.

### Manual deploy fallback

Any static host works (Netlify, Cloudflare Pages, Vercel, Surge). Publish the repository root; there is no build command, and every asset path is relative.

---

## Submission checklist (IAIB 2026)

- [x] Log fields: Date, Subject, Minutes, Confidence 1–5 (with validation)
- [x] Editable weekly goal + dashboard with total, per-subject chart, weakest subject, progress
- [x] History persisted newest-first; edit/delete with instant dashboard updates
- [x] Filter/search by subject and date range (+ Last 7 days shortcut)
- [x] At least two dynamic smart alerts, both date-based: exact Science alert and weekly shortfall alert
- [x] Science alert clears/changes when recent Science is logged; shortfall recomputed from the rolling week
- [x] Works on laptop and small phone (320px–1440px tested); no login/backend; browser persistence; fictional sample data only
- [x] Bonus extras: Today’s Focus (rule-based coach), 7-day strip + streak, exam countdown, focus timer with log-on-complete, Revision Radar, export JSON, undo delete
- [x] All tools/AI/libraries disclosed (including the demo video tools); no secrets in the public repo
- [x] Public GitHub repository with code, README, tests, screenshots, demo script and video master
- [x] Live link <https://kalp12265.github.io/studysprint/> deployed from `main` via GitHub Actions and verified in a fresh incognito-style browser context and on a 390px phone viewport — keep Pages enabled until 27 December 2026
- [x] 2–3 minute demo video (2:58.00) on **Google Drive** with link access (same file ID as the earlier cut): <https://drive.google.com/file/d/1-cFNSl3yX7lpLazNGE4yqNu6trafx1Lr/view?usp=sharing> · master in `docs/demo/studysprint-demo.mp4` · script in `docs/DEMO_SCRIPT.md`

For the submission form use **repository:** <https://github.com/kalp12265/studysprint> · **live app:** <https://kalp12265.github.io/studysprint/> · **demo video (Google Drive):** <https://drive.google.com/file/d/1-cFNSl3yX7lpLazNGE4yqNu6trafx1Lr/view?usp=sharing>.

---

## License

[MIT](LICENSE) © 2026 Kalp Jain. Bundled fonts are licensed under the SIL Open Font License 1.1 (see `assets/fonts/*-OFL.txt`).
