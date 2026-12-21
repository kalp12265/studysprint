# StudySprint demo video — script, chapters and production notes

**Watch (Google Drive):** [StudySprint — Smart Study Planner — IAIB 2026 Demo (2m58s).mp4](https://drive.google.com/file/d/1-cFNSl3yX7lpLazNGE4yqNu6trafx1Lr/view?usp=sharing) — stored in the owner's Google Drive with link sharing (*Anyone with the link → Viewer*); no Google sign-in is needed to watch or download. Direct download: <https://drive.google.com/uc?export=download&id=1-cFNSl3yX7lpLazNGE4yqNu6trafx1Lr>. Optional mirror (not the submission link): [unlisted YouTube](https://youtu.be/Kua98yAVqb4) — may still show the earlier 2:38 cut; the Drive file is always the current video.

**Local master:** [`docs/demo/studysprint-demo.mp4`](demo/studysprint-demo.mp4) (committed with the repo).

| Property | Value |
|---|---|
| Hosting | Google Drive, link sharing **Anyone with the link → Viewer** (no sign-in required) · optional mirror: unlisted YouTube |
| Length | **2:58.00** (178.00 s, under the 3:00 limit) |
| Video | 1280×720, 30 fps constant frame rate, 5,340 frames, H.264 High, yuv420p, BT.709, ~1.22 Mbps + fast-start |
| Audio | AAC-LC, 48 kHz stereo, ~172 kbps, **−16.1 LUFS** integrated, −4.1 dBTP true peak, LRA 5.6 LU; human-sounding ElevenLabs narration + the app's own timer chime, **no music** |
| Size | 31.2 MB (31,178,153 bytes) |
| Narration | English — 9 scene clips generated from the script below in **ElevenLabs** by the project owner (157.3 s of speech) |
| Data shown | **Fictional sample data only** (11 sessions, 10-hour goal, "Mid-term exams" in 12 days, recorded Sunday 20 December 2026) |

Everything visible inside the app frames is the real, unmodified StudySprint app at commit `4a0b859` — plain HTML/CSS/JS in Chrome, driven by Playwright, including the three routed pages (**Overview**, **Sprint**, **Study log**), the mobile bottom sheets and the top-right fullscreen toggle. The title card (0:00), the eight chapter cards, the phone backdrop (1:57), the "Under the hood" scene (2:15) and the roadmap/CTA scene (2:36) are **designed HTML/CSS artwork** rendered to frames; they are never passed off as app screens.

> **Replaced in place.** The 2:58 cut is stored as a new version of the **same Google Drive file** (`1-cFNSl3yX7lpLazNGE4yqNu6trafx1Lr`) in place of the earlier 2:38 version, so the link already submitted stays identical. The earlier cut was recorded before the three-page tab bar and fullscreen toggle existed and used a synthetic voice.

---

## Chapters

| Time | Chapter | What it proves |
|---|---|---|
| **0:00** | Title card | What StudySprint is and the three-step promise: Log it · Spot the gap · Sprint on it — with the three-page tab bar already in the preview |
| **0:02** | Hook — "Another checklist." | The problem (a generic to-do app that stops at the tick) versus the real planner: the overlay stamps *ANOTHER CHECKLIST* and wipes up to the actual Overview page |
| **0:15** | **Overview**: weekly goal, chart, three live alerts, Today's Focus | Mandatory dashboard + both required alerts + rule-based coach label, all on one calm page |
| **0:35** | Act on the Science alert → log 30 min | Pre-filled form, save, alert turns green, shortfall drops to 6 h 30, chart rebalances, 30% → 35%, pill switches to *Saved locally*, privacy card |
| **0:54** | **Study log**: edit in place, delete + confirm + Undo, filters | Newest-first history, pre-filled edit, confirmation dialog, one-tap Undo, subject / Last 7 days / search filters, backwards-range notice with its own empty state |
| **1:14** | **Goals & coach**: 3 h target met, then 4 h | 100% + confetti + green goal alert, then raise the goal and watch the ring drop to 87%, the shortfall return and Today's Focus rewrite itself; labelled *Rule-based coach* |
| **1:36** | **Sprint**: focus timer from Today's Focus, live dot, log in one tap, Revision Radar | Start on Overview → jumps to Sprint and starts a 60-minute Science block, keeps counting across pages (live dot), completes with chime, one-tap log, radar updates |
| **1:57** | **On your phone** (390×844) | The same three routed pages as bottom sheets and stacked cards from 320 px up: add-session sheet, export JSON backup, clear everything, fresh planner |
| **2:15** | **Under the hood** | Plain HTML, CSS, vanilla JS; Python shown as dev/test tooling only; five zeros (no framework, back-end, cookies, analytics or CDN), `localStorage`, escaped input, offline from local files |
| **2:36** | **Roadmap & CTA** | Free · Local (live now); Pro · Sync + coach and Institutions labelled **roadmap**; tagline and URL held for the final call to action |

Exact scene boundaries in the master (30 fps, frame-accurate): title 0.000–2.200 · **S1 Hook 2.200–13.367** · card 02 13.367–14.767 · **S2 Overview 14.767–33.533** · card 03 33.533–34.933 · **S3 Act on the alert 34.933–53.067** · card 04 53.067–54.467 · **S4 Study log 54.467–72.200** · card 05 72.200–73.600 · **S5 Goals & coach 73.600–95.033** · card 06 95.033–96.433 · **S6 Sprint 96.433–115.833** · card 07 115.833–117.233 · **S7 Phone 117.233–133.767** · card 08 133.767–135.167 · **S8 Under the hood 135.167–154.267** · card 09 154.267–155.667 · **S9 Roadmap & CTA 155.667–178.000**.

### The eight chapter cards (1.4 s each, dark ink-green + accent glow, gentle 1.000→1.022 push-in)

| After | Card | Headline | Sub-line | Pills |
|---|---|---|---|---|
| S1 | **02 Overview** | See the whole week. | Weekly goal, time by subject, three live alerts and Today's Focus on one calm page. | Weekly goal · Time by subject · 3 live alerts · Today's Focus |
| S2 | **03 Act on the alert** | From alert to logged session. | Open the pre-filled form, save 30 minutes of Science, and watch every number react. | Pre-filled form · Live alerts · 35% goal · Saved locally |
| S3 | **04 Study log** | Every session, fully editable. | Edit in place, delete with confirmation, undo in one tap, then filter, search or clear. | Edit in place · Confirm + Undo · Filters & search · Friendly empty states |
| S4 | **05 Goals & coach** | Goals change. The plan follows. | Hit 100% with confetti, then raise the bar and watch Today's Focus rewrite itself. | 100% + confetti · Green alert · 15-min realistic ask · Rule-based coach |
| S5 | **06 Sprint** | Focus timer & Revision radar. | One tap starts a 60-minute Science block, keeps counting across pages, then logs in one tap. | Jumps to Sprint · 60-min block · Live dot across pages · One-tap log |
| S6 | **07 On your phone** | Same planner. Pocket-sized. | The three pages become a bottom-sheet planner from 320px up — export, clear, start fresh. | Bottom-sheet planner · 320px up · JSON backup · Clear in one tap |
| S7 | **08 Under the hood** | Plain web tech. Zero black boxes. | HTML, CSS and vanilla JavaScript, Python tooling, localStorage, escaped input, offline-ready. | HTML + CSS · Python tooling · Vanilla JavaScript · localStorage |
| S8 | **09 Roadmap & CTA** | Free today. Privacy-first next. | What is live now, what is honestly labelled roadmap — and where to try it free. | Free · live now · Pro · roadmap · Institutions · opt-in · Try it free |

---

## Narration script (as spoken in the final video)

Nine clips, generated in **ElevenLabs** by the project owner from the script below. Each scene starts its clip 0.33 s (10 frames) after the picture cuts in; S1–S8 end with ~0.3 s of natural tail before the chapter card, and S9 leaves ~1.7 s of hold for the call to action. Total speech ≈ 157.3 s inside the 178.0 s runtime.

### 2.200–13.367 — S1 Hook (10.5 s clip)

> Most study apps give you another checklist! StudySprint shows where your time went and exactly what to do next. No sign-up, no server, just clarity.

**On screen.** Opens on a designed paper overlay: a mock to-do app **TaskList Pro** — chip *ANOTHER STUDY APP*, eyebrow *YOUR WEEK, PLANNED*, headline **"Another checklist."**, *"Tick the boxes. Feel productive. Still no idea where your study time actually went."*, a card *Today's tasks · 7 items · 0 minutes studied* with four unchecked rows (Revise Science notes, Make flashcards, Highlight the textbook, Reorganise the planner), lower-left *"Generic to-do apps stop at the tick."* and lower-right *"Sound familiar?"*. As the cursor hovers the rows, a coral stamp **ANOTHER CHECKLIST** slams onto the card, then the whole overlay flips away to reveal the real Overview page. The cursor scrolls through the actual hero *"Know where your study time went."* with its 01 Log it / 02 Spot the gap / 03 Sprint on it steps, the **Today's Focus** card and the subject chart, to the footer, and back to the top. A rendered cursor and click ripple are overlaid during recording; every hover, scroll and page state is genuine app output.

### 14.767–33.533 — S2 Overview: goal, chart, three live alerts (18.1 s clip)

> Open it and sample data is already working, your weekly goal, time by subject, and three live alerts. It flags Science after 3 quiet days, shows how far you are from this week's target, and names your lowest confidence subject. Every number comes from your log, and updates the moment your log changes.

**On screen (real app, 1280×720 desktop, fresh sample data, Overview page):**
- Header pill **Sample data** (coral dot) — *"Private on this device"* and the **Fullscreen** toggle sit beside **+ Log session**; tab bar shows **Overview** active.
- **Weekly goal · Your 7-day target**: large **3h 00m** of 10h goal, *Rolling 7 days · 14 Dec 2026 – 20 Dec 2026*, *7 hr left to hit your 10h target.*, ring **30% OF GOAL**, bar *30% of weekly target / 3 hr logged*.
- **Smart alerts · What needs attention** (LIVE pill): three live alerts —
  1. coral **"You haven't studied Science for 3 days. Time to revise it!"** (*Last Science session was 3 days ago — one session clears this.*) with **+ Log Science**;
  2. amber **"You're 7 hours short of this week's target."** (*3 hr logged so far · 7 hr to go.*);
  3. neutral **"Science is your lowest-confidence subject at 2.0/5."** (*Across 3 sessions · lowest rating 2/5.*) with **+ Log Science**.
- **Today's Focus** dark card, badge **Rule-based coach**: *"Give Science 60 minutes today."*, **60 MIN TODAY** tile, *"That's about 60 minutes a day for the next 7 days to close your 7 hr gap."* and *Start focus timer* / *Log it instead*.
- **Where time went · Study time by subject** (Last 7 days): Maths 1h 10m · 39%, English 55m · 31%, Computer Science 30m · 17%, Science 25m · 14%; footer *4 subjects · 3 hr total* and *100% local-first · No account. No tracking. Fictional sample data only.*
- The cursor hovers the Sample data pill, the Edit goal pill, the chart header, the three alerts and the chart bars; the page scrolls back up as S2 ends.

### 34.933–53.067 — S3 Act on the alert: log 30 min of Science (17.5 s clip)

> Act on the Science alert. The form opens pre-filled. 30 minutes, confidence four, save. Instantly, the alert turns green, the shortfall drops to 6 hours 30, the chart rebalances and progress rises. No account, no upload. Nothing leaves this device.

**On screen (real app, fresh sample data):**
- Cursor glides to **+ Log Science** on the coral alert and clicks → the **Log a study session** dialog opens pre-filled with Date **20-12-2026** (Today selected), Subject **Science**, confidence row 1–5 (*Lost · Shaky · Fair · Solid · Ace*), with *1 = lost · 5 = ace. Your lowest average-confidence subject becomes your weakest subject.*
- Types **30** into Minutes, picks confidence **4 (SOLID)**, clicks **Save session**.
- On save, in one frame: toast **"Session logged: 30 min of Science."**, header pill **Sample data → Saved locally** (green dot), **3h 00m → 3h 30m** of 10h, ring and bar **30% → 35%** (*6 hr 30 min left to hit your 10h target.*, *3 hr 30 min logged*), Science alert becomes green **"Science is fresh — you studied it today. Keep it up!"** (*Today's Science session is already logged.*), shortfall becomes amber **"You're 6 hours 30 minutes short of this week's target."** (*3 hr 30 min logged so far · 6 hr 30 min to go.*), confidence alert **"Science is your lowest-confidence subject at 2.5/5."** (*Across 4 sessions · lowest rating 2/5.*), Today's Focus copy rewrites to *"That's about 60 minutes a day for the next 7 days to close your 6 hours 30 minutes gap."* and the chart rebalances (Maths 33%, English 26%, Computer Science 14%, Science 26%).
- Cursor hovers the green Science alert, the recomputed shortfall, the updated confidence alert and the chart (Maths 33%, English 26%, Computer Science 14%, Science 26%), scrolls down to the footer's *"100% local-first · No account. No tracking. Fictional sample data only."* line, then returns to the top and hovers the **Saved locally** header pill.

### 54.467–72.200 — S4 Study log: edit, delete, Undo, filters (17.1 s clip)

> Every session lands in Study log. Edit in place or delete with confirmation and one tap undo. Filter by subject or date. Tap last seven days or search. A backwards date range explains itself instead of showing a blank table. No dead ends, no lost work.

**On screen (real app, Overview sample state, Study log page, 11 sessions):**
- **Study log** heading with **11 sessions** badge, *"Search, filter, edit or remove every session saved on this device."*, filter panel (Search subject, Subject, From, To, Last 7 days, Clear) and the newest-first table: Today Maths 45 min 3/5, Yesterday English 30 min 4/5, 18 Dec Maths 25 min 3/5, 17 Dec Science 25 min 2/5 …
- **Edit in place:** clicks the pencil on the newest row (Today · Maths · 45 min · 3/5) → **Edit study session** dialog opens pre-filled → replaces Minutes with **35** → **Save changes** → the row immediately reads **35 min** and the list re-renders; toast.
- **Delete + confirm + Undo:** clicks the bin on that row → **Delete this session?** confirmation (*"Maths · 35 min · confidence 3/5 · Sunday, 20 December 2026. You can undo right after deleting."*, buttons *Cancel* / **Delete session**) → **Delete session** → the row disappears, the toast reads **"Deleted Maths · 35 min."** with an **Undo** button → cursor clicks **Undo** → toast **"Session restored."** and the row is back (**11 sessions**).
- **Filters:** chooses **Science** in Subject → *Showing 3 of 11 sessions* (17 Dec 25 min, 12 Dec 40 min, 6 Dec 30 min); with Science still selected taps **Last 7 days** → From **14-12-2026**, To **20-12-2026**, *Showing 1 of 11 sessions*; clicks **Clear** → back to 11 sessions. Types **math** in Search subject → *3 of 11*; clears it.
- **Backwards date range:** sets From to **20-12-2026** and To to **14-12-2026** → inline amber notice **"“From” is after “To”. Flip the dates to bring your sessions back."** and a dedicated empty state with the search icon, **"That date range is backwards."**, *"The “From” date comes after the “To” date. Adjust either one, or clear filters to see every session."* and a **Clear all filters** button (not a blank table). Cursor clicks **Clear all filters** → all 11 sessions return.
- Note: S3 and S4 are separate recordings from the same deterministic sample seed (11 sessions, 3h 00m) so each scene starts on a clean, readable page.

### 73.600–95.033 — S5 Goals & coach: 3 h met, then 4 h (20.8 s clip)

> Goals change! Set 3 hours and StudySprint celebrates! 100%! Confetti! A green goal alert! Raise it to 4 and the ring drops. The shortfall returns and today's focus rewrites itself with a smaller, realistic ask. It's a rule-based coach. The reasoning is visible, not a black box.

**On screen (real app, 12 sessions = sample + the 30-minute Science session logged earlier in the week, 3h 30m logged):**
- **Edit goal** on the Weekly goal card opens **Set your weekly goal** (10 h prefilled, quick chips *6 hrs · 8 hrs · 10 hrs · 12 hrs · 15 hrs*, *Cancel* / *Save goal*).
- Types **3** and saves → ring and bar read **100%** (100% OF GOAL), *3h 30m of 3h goal*, *Target met — 30 min above your 3h goal.*, confetti bursts, toast **"Goal set to 3h — target met!"**, the shortfall alert is replaced by the green **"Weekly target hit — and then some!"** (*You've logged 3 hr 30 min against your 3h goal (30 min extra).*), and Today's Focus switches to **"Protect your lead: review Science for 25 minutes."**
- Reopens **Edit goal**, sets **4** hours, saves → the ring drops to **87%** (*3h 30m of 4h, 30 min left to hit your 4h target.*), the amber shortfall alert returns **"You're 30 minutes short of this week's target."** (*3 hr 30 min logged so far · 30 min to go.*), toast **"Weekly goal set to 4h."**, and Today's Focus rewrites itself to **"Give Science 15 minutes today."** with the **Rule-based coach** badge, **15 MIN TODAY** tile, *"That's about 15 minutes a day for the next 7 days to close your 30 minutes gap."* and the reasons (*Avg confidence 2.5/5 · Studied today*).
- The cursor hovers the badge, the ring, the alert and the focus reasons.

### 96.433–115.833 — S6 Sprint: focus timer, live dot, one-tap log, Revision Radar (18.8 s clip)

> Need momentum? Hit start focus timer. StudySprint jumps to sprint and starts a 60-minute science block. It keeps counting while you switch pages. See the live dot. When it finishes, log it with one confidence tap. Revision radar spots subjects going quiet before they slip. The timer is fast-forwarded here for the demo.

**On screen (real app, fresh sample state, 11 sessions, 3h 00m):**
- Hovers **Start focus timer** in Today's Focus on Overview and clicks → the app jumps to the **Sprint** page (`#/sprint`), scrolls the Focus timer card into view and starts a **60-minute Science** sprint (preset **60m** active, *Focusing*, coral countdown ring, **Pause**).
- Switches to **Overview**, then to **Study log**, then back to **Sprint**: the timer keeps counting the whole time, and the **Sprint** tab shows a small live dot while it runs.
- A dark pill above the timer card, **"Timer fast-forwarded for this demo"**, appears as the demonstration fast-forwards. The recorder briefly overrides `Date.now` (+65 minutes) so the *real* timer completion path runs; it is restored right after logging. **This is the only non-real-time interaction in the video and it is labelled on screen.**
- The countdown reaches **00:00 · COMPLETE** (teal ring) and the app plays its three-tone chime — the same tones are synthesised into the soundtrack at this timestamp (107.28 s). Picks confidence **4 (Solid)** and clicks **Log completed session** → toast **"Logged 1 hr of Science from your focus timer."**, the timer resets to **60:00 · Ready** (Start focus), the header pill flips to **Saved locally**, and *1 hr of Science* joins today's log.
- Scrolls to **Revision radar** (now **2 flagged** — Science dropped out because it was just logged): **History** (*Quiet 12 days*) and **Computer Science** (*Quiet 4 days*), footnote *"Quiet 3+ days or below 2.5 avg confidence."* The cursor moves across the rows as the voice says the timer is fast-forwarded, and the **"Timer fast-forwarded for this demo"** pill is shown again with that line.

### 117.233–133.767 — S7 On your phone (15.9 s clip)

> On a phone, the same three pages become a bottom sheet planner, thumb-friendly from 320 pixels up. Export a JSON backup anytime. Clear everything, and you're back to a fresh planner in one tap. Same data, same privacy, pocket-sized.

**On screen (real app, 390×844 mobile viewport recorded in Chrome, composited into the phone illustration):**
- Left column of the designed backdrop: eyebrow *ON YOUR PHONE*, headline **"Same planner. Pocket-sized."**, *"The same Overview, Sprint and Study log pages become a bottom-sheet planner, thumb-friendly from 320px up."*, three numbered rows (*Same three pages* — Overview · Sprint · Log; *Add sessions in a bottom sheet* — thumb-friendly; *Export a JSON backup — or clear and start fresh* — one tap) and footer `kalp12265.github.io/studysprint` · *built with vanilla HTML, CSS & JavaScript*.
- Inside the phone (rounded 306×662 mask at 841, 29 on the 1280×720 canvas): starts on Overview with sample data and the **Sample data** pill; taps **Sprint** (study rhythm + timer + radar) and **Study log** (filter panel + stacked session cards); taps the coral **+ Log session** FAB → the **Log a study session** bottom sheet slides up → taps **Cancel**.
- Taps **Overview**, then the header pill → **Private by design** bottom sheet: *"StudySprint lives entirely in this browser. There is no account, no server, no cookie and no tracking."*, status *"Sample data is loaded — all fictional and seeded around today so the alerts are ready to show."*, **Export a backup**, **Load sample data**, **Clear everything**.
- Taps **Export a backup** → status updates to **"Backup downloaded as studysprint-backup-2026-12-20.json. Keep it somewhere safe."** and a toast confirms **"Backup downloaded: studysprint-backup-2026-12-20.json"**.
- Taps **Clear everything** → **Clear everything?** confirmation (*"This removes every study session, resets your weekly goal to 10 hours and clears the exam countdown. It can't be undone - export a backup first if you need one."*, buttons *Cancel* / **Clear everything**) → taps the red **Clear everything**.
- Fresh-planner state: pill **Saved locally**, **0 sessions**, goal **0m of 10h (0%)**, empty chart **"No study time in the last 7 days yet."**, Today's Focus **"Your first focus starts with one log."** with a **+ Log your first session** button, toast **"Everything cleared — your fresh planner is ready."**; scrolls the fresh Overview to show the empty focus card and chart.
- The 390×844 recording is masked to a rounded rectangle and placed over the phone illustration; the composite eases in from paper and pushes in 1.000→1.020 gently.

### 135.167–154.267 — S8 Under the hood (18.4 s clip)

> Under the hood, plain HTML, CSS, Python, and JavaScript. No framework, no back-end, no cookies, no analytics, no CDN. Your data lives in local storage, user input is escaped, and the app runs offline from local files. That's privacy you can inspect.

**On screen (designed dark "blueprint" card, 1280×720, deterministic HTML/CSS with `window.renderAt(t)`):** eyebrow **08 · UNDER THE HOOD**, header chip *CHAPTER 08 / 09 · UNDER THE HOOD*, headline **"Plain web tech. Zero black boxes."**, side note *"Every file ships as-is. No build step. No hidden service."*, topic pills **HTML + CSS · Python tooling · Vanilla JavaScript · localStorage**.
- **Project files** card, titled *VIEW SOURCES ON GITHUB*: `studysprint/` with `index.html` (*markup, dialogs, three views*), `styles.css` (*design tokens & layout*), `js/logic.js` (*alerts, focus, radar rules*), `js/store.js` (*localStorage read / write*), `js/app.js` (*renders the three pages*), `assets/fonts/` (*self-hosted, no CDN*), and `scripts/ + tests/` tagged **PYTHON · DEV ONLY**. A highlighted note reads: **"Python is dev & test tooling only — screenshot and end-to-end test scripts. It never runs in your browser."** Footer: *Static files, served anywhere · MIT License*.
- **What is not in the app** card, *NOTHING TO SIGN UP FOR*: five tiles pop in one by one with the voice — **0 Framework** (*No React, no build step*), **0 Back-end** (*No server, no database*), **0 Cookies** (*Nothing to consent to*), **0 Analytics** (*No trackers, no beacons*), **0 CDN** (*Fonts & code self-hosted*).
- **Your data lives here · BROWSER LOCALSTORAGE** card highlights as the voice reaches it: key **`studysprint.v1`**, a code panel `// stays on this device` with `{ "version": 1, "sessions": [ … ], "meta": { "isDemo": true } }`, footer *"No account. Export a JSON backup any time."*
- **Input is escaped** card, *XSS-SAFE BY DEFAULT*: *"Subject names and notes are rendered as text, never raw HTML."* with the chip `<script>` → **textContent**.
- **Runs offline** card, *WORKS OFFLINE*: *"Open it from local files — the planner keeps working with no network."*
- Inspect bar across the bottom: **OPEN SOURCE · INSPECT EVERY LINE** `github.com/kalp12265/studysprint`, stamp **"That's privacy you can inspect"**, right side *StudySprint · 2:58 demo · IAIB 2026* and *Fictional sample data · Built with OpenCode + DeepSeek V4.1 Flash*.

### 155.667–178.000 — S9 Roadmap & call to action (20.3 s clip + final hold)

> StudySprint is free and private at its core. Next, Pro adds encrypted sync and a clearly labelled AI coach. Institutions get opt-in, aggregate insights, never surveillance. Log it. Spot the gap. Sprint on it. Try it free at kalp12265.github.io/studysprint.

**On screen (designed dark roadmap card, deterministic HTML/CSS):** eyebrow **09 · ROADMAP & WHERE TO TRY IT**, header chips **ROADMAP ITEMS ARE LABELLED** and *CHAPTER 09 / 09*, headline **"Free and private at its core."**, right note *"What ships today is labelled Live now. What comes next is labelled Roadmap."*
- Three tier cards appear as faint ghost cards and light up in order as the voice reaches them:
  - **Free · Local** *(LIVE NOW, teal)* — *"The whole planner, in your browser"*: Overview, live alerts & Today's Focus; Focus timer, Revision radar & study log; JSON backup · no account · no server. Footer: *"Available right now — free, no login."*
  - **Pro · Sync + coach** *(ROADMAP, amber)* — *"A trust-first companion, later"*: End-to-end encrypted sync across devices; A clearly labelled AI coach, built on your log. Footer: *"Roadmap concept — not shipping today."*
  - **Institutions** *(ROADMAP · OPT-IN, blue)* — *"For schools and coaching centres"*: Opt-in, aggregate study-habit insights; Never individual surveillance. Footer: *"Roadmap concept — consent first, always."*
- Footnote line with amber dot: **"Pro and Institutions are roadmap concepts, not available today. Free is live now at the link below."**
- Tagline **"Log it. Spot the gap. Sprint on it."** — each phrase's underline highlight draws in as it is spoken.
- CTA bar glows and a chip pops: **TRY IT FREE — OPEN IN ANY BROWSER** `kalp12265.github.io/studysprint` (with a diagonal arrow button), *github.com/kalp12265/studysprint · MIT License*, *Fictional sample data · Built with OpenCode + DeepSeek V4.1 Flash*, chip **Free · no login · works on your phone**. Held for ~1.7 s after the voice ends, last 0.55 s fades to dark `#0b1c17`.

> **Roadmap honesty:** only **Free · Local** is marked **LIVE NOW**. Pro and Institutions are tagged **ROADMAP** / **ROADMAP · OPT-IN** with *"not shipping today"* footers, and the footnote repeats it in plain words. Python is labelled **DEV ONLY** with an explanation that it never runs in the browser.

---

## How the video was made

1. **Script and voice-over.** The script above was written first, scene by scene, around the current three-page app. The project owner generated the nine clips in **ElevenLabs** (157.3 s total). Word-level timings were extracted from the rendered audio with **faster-whisper** (small model) and, with the clip boundaries, drove every cursor move, scroll, click and typed field in the recordings — no gesture was hand-timed.
2. **Frame-accurate timeline.** 30 fps, 178.00 s = 5,340 frames: title 66 f, then for each scene a 10-frame lead-in before the voice (0.333 s), voice-length picture, and a 9-frame tail; eight 42-frame chapter cards between scenes; 22.33 s for S9 with its 51-frame CTA hold. Scene lengths: S1 335 f, S2 563 f, S3 544 f, S4 532 f, S5 643 f, S6 582 f, S7 496 f, S8 573 f, S9 670 f.
3. **Designed stills and cards.** The title card, the eight chapter cards and the phone backdrop were authored as small HTML/CSS pages, rendered in Google Chrome at 1280×720 and saved as PNGs. The title poster is the same title card (`docs/demo/poster.jpg`).
4. **Real app recordings (S1–S7).** Playwright drove the real app in Chrome on a local server, with per-scene deterministic seeds (sample state, or sample + one logged 30-minute Science session). Desktop scenes were recorded at **1280×720** (25 fps VP9 webm) with a rendered cursor/ripple overlay and a magenta sync marker; the phone scene was recorded at **390×844** and composited into the phone illustration (306×662 rounded mask at 841, 29). The assembler locates the marker in every raw clip to find its exact timeline zero, trims there, resamples 25→30 fps (frames are held/dropped to the 30 fps grid), converts to BT.709 yuv420p and enforces the exact scene frame counts.
5. **Static scenes (S8, S9).** Authored as deterministic HTML/CSS/JS cards with a `window.renderAt(t)` hook; Chrome screenshots each frame at t = i/30 and pipes PNGs to FFmpeg, so cue sync is frame-exact. The S9 fade-out to dark is applied in the final encode.
6. **Assembly.** Pillow renders the title/chapter zoom+fade frames and the phone composite; all 18 segments are concatenated in stream copy, checked for 5,340 frames, and muxed (`+faststart`) with the audio.
7. **Audio.** The nine narration clips are delayed to each scene's voice start with FFmpeg `adelay`/`amix`. The app's timer chime (same three tones, 0.16 s stagger and envelope as `playTimerChime()` in `js/app.js`) was synthesised and placed at **107.28 s**, where the timer completes on screen. The mix measured −19.21 LUFS raw, was gained and limited at −1.3 dBFS → **−16.10 LUFS, −4.1 dBTP**, and encoded AAC-LC 192 kbps at 48 kHz stereo. No music, no stock sounds.
8. **QA.** ffprobe confirmed 5,340 frames at 30 fps, 178.00 s and the exact scene boundaries; every voice clip fits its scene with a ~0.3 s tail (S9 1.7 s); contact sheets and full-resolution frames were reviewed for every scene, every chapter card, the phone composite and the fades; the fast-forward label was confirmed on screen; loudness was re-measured on the muxed file.

### Tools and AI used for the video

- **OpenCode** agent harness with **DeepSeek V4.1 Flash** — wrote the script, the scene-recording and assembly scripts, the designed artwork pages and the QA checks, and ran the review.
- **ElevenLabs** — text-to-speech narration, generated from the script by the project owner. No stock footage, no music, no human voice recording was used.
- **faster-whisper (small)** — word-level timestamps on the narration audio to sync every cursor move and scroll to the voice.
- **Playwright** (Python) driving **Google Chrome** — screen-recorded the real app (desktop 25 fps VP9 webm; phone 390×844) and rendered the static title/chapter/S8/S9 frames at 30 fps.
- **FFmpeg 9.0.2** — timing, trimming, 25→30 fps resampling, BT.709 colour conversion, phone compositing, loudness normalisation (`loudnorm` + limiter), H.264/AAC encoding and muxing.
- **Python 3.12 + Pillow + numpy** — title/chapter zoom+fade frames, phone compositing, chime synthesis and audio level checks.
- **OpenCode browse** — in the owner's own signed-in Chrome: created the GitHub repository, enabled GitHub Pages, uploaded the original demo video to the owner's **Google Drive**, set link sharing to *Anyone with the link → Viewer*, and uploaded the unlisted YouTube backup. The owner uploaded the 2:58 cut in place of the earlier 2:38 version directly in Chrome (same file ID). No account credentials are stored in the repository.
- **GitHub CLI (`gh`)** — enabled the Pages build configuration and checked workflow runs.

### Honesty notes

- All study sessions, confidence scores, exam name and dates are **fictional sample data** generated relative to the recording date (Sunday 20 December 2026: rolling week 14–20 Dec 2026, exam in 12 days). No real student data is shown.
- The **only** sped-up interaction is the focus timer in S6 (`+65 min` to `Date.now` for under a second, restored right after logging) and it is labelled **"Timer fast-forwarded for this demo"** on screen twice, including while the narration says so. Every other save, edit, delete, undo, filter, goal change, timer start/switch/log, export and clear is the real app responding in real time.
- Title, chapter cards, phone backdrop, the "Under the hood" card and the Roadmap card are designed HTML/CSS artwork; they are labelled as chapters/explainers and are never shown as app screens. The app footage (S1–S7) is not hand-animated or composited beyond the cursor overlay, the phone mask and the title/score trims.
- **Rule-based vs AI:** the coach shown in the product is labelled **Rule-based coach** everywhere. "AI coach" appears only as a **future Pro roadmap** item in S9, explicitly tagged ROADMAP.
- **Python:** the app runtime is plain HTML, CSS and vanilla JavaScript. Python is used only for dev/QA tooling (Playwright screenshot and end-to-end test scripts); S8 says so on screen.
- The narration is ElevenLabs text-to-speech generated by the owner from the script, the chime is the app's own completion sound, and there is no background music.
