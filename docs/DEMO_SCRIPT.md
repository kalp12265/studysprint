# StudySprint demo video — script, chapters and production notes

**Watch (Google Drive):** [StudySprint — Smart Study Planner — IAIB 2026 Demo (2m38s).mp4](https://drive.google.com/file/d/1-cFNSl3yX7lpLazNGE4yqNu6trafx1Lr/view?usp=sharing) — stored in the owner's Google Drive with link sharing (*Anyone with the link → Viewer*); no Google sign-in is needed to watch or download. Direct download: <https://drive.google.com/uc?export=download&id=1-cFNSl3yX7lpLazNGE4yqNu6trafx1Lr>. Optional mirror (not the submission link): [unlisted YouTube](https://youtu.be/Kua98yAVqb4).

**Local master:** [`docs/demo/studysprint-demo.mp4`](demo/studysprint-demo.mp4) (committed with the repo).

| Property | Value |
|---|---|
| Hosting | Google Drive, link sharing **Anyone with the link → Viewer** (no sign-in required) · optional mirror: unlisted YouTube |
| Length | **2:37.70** (157.70 s, under the 3:00 limit) |
| Video | 1280×720, 30 fps constant frame rate, 4,731 frames, H.264 High, yuv420p, BT.709, ~1.26 Mbps + fast-start |
| Audio | AAC-LC, 48 kHz stereo, ~166 kbps, **−16.1 LUFS** integrated, −1.2 dBTP true peak, LRA 3.9 LU; synthetic narration + the app's own timer chime, **no music** |
| Size | 28.2 MB |
| Caption / narration language | English (synthetic voice: `edge-tts` 7.4.2, `en-IN-NeerjaNeural`, rate +4%) |
| Data shown | **Fictional sample data only** (11 sessions, 10-hour goal, "Mid-term exams" in 12 days) |

Everything visible inside the app frames is the real, unmodified StudySprint app — plain HTML/CSS/JS in Chrome, driven by Playwright. The title card (0:00), the phone backdrop (1:59) and the outro (2:17) are designed HTML/CSS artwork rendered to stills; they are never passed off as app screens.

---

## Chapters

| Time | Chapter | What it proves |
|---|---|---|
| **0:00** | Title card | What StudySprint is and the three-step promise: Log it · Spot the gap · Sprint on it |
| **0:13** | Dashboard, goal, chart, smart alerts, Today's Focus | Mandatory dashboard + both required alerts + rule-based coach label |
| **0:42** | Log Science from the alert | Add form validation, instant alert clearing, live shortfall / chart / progress / pills, persistence |
| **1:08** | History: edit in place, delete confirmation, Undo, filters | Persisted newest-first history, edit/delete with instant updates, search, subject & date-range filters, backwards-range guard |
| **1:25** | Weekly goal: 3 h target met (100%), then 4 h (87%) | Editable goal, progress that tops out only when the target is truly met, alert text driven by state |
| **1:40** | Focus timer from Today's Focus + Revision Radar | Sprint timer with log-on-complete, chime, and the spaced-revision radar |
| **1:59** | On a phone: bottom sheet, logs, export, clear | 390 px mobile layout, stacked cards, data dialog, JSON backup download, fresh-planner state |
| **2:17** | Outro | Business model: free local core → Pro sync + AI coach → opt-in institution tier |

Exact scene boundaries in the master: 0.00, 13.233, 42.000, 68.400, 85.000, 100.767, 119.533, 137.900, end 157.700 s.

---

## Narration script (as spoken in the final video)

The voice-over is synthetic (Edge TTS, voice `en-IN-NeerjaNeural`, +4 % rate, 48 kbps mono source), generated per scene so each clip could be timed to its chapter. Total speech ≈ 149.9 s inside the 157.7 s runtime.

### 0:00 — Title (12.2 s clip)

> Meet StudySprint: a smart study planner that turns your study log into clear next steps. No sign-up, no server — just you, your browser, and a better week.

**On screen (0:00.00–0:13.23):** warm paper title card with the StudySprint wordmark, headline **"Know where your study time went."**, subhead *"Log what you studied. Spot what's slipping. Close your week stronger — without an account."*, three step chips (**01 Log it · 02 Spot the gap · 03 Sprint on it**) and, on the right, preview cards drawn from the same sample numbers the app uses: *Weekly goal 3h 00m of 10h · 30%*, the two required alerts, and a dark **Today's Focus · Rule-based coach** card reading *"Give Science 60 minutes today. Avg confidence 2.0/5 · Last studied 3 days ago."* Footer: "No login · Local-first · Works on phone & laptop" and `kalp12265.github.io/studysprint`. Slow 1.000→1.022 push-in, 0.50 s fade-in from paper, 0.40 s fade-out to paper.

### 0:13 — Dashboard & smart alerts (27.9 s clip)

> Sample data loads on first open. StudySprint sums your last seven days against your weekly goal, then shows where your hours went, by subject. Smart alerts flag Science if you haven't studied it for three days, and how far you are from this week's target. Today's Focus is a rule-based coach: it picks your weakest subject and turns the gap into one simple ask — give Science sixty minutes today.

**On screen (real app, 1280×720 desktop viewport, fresh sample data):**
- Cursor hovers the coral-dot **Sample data** pill in the header.
- Scrolls to **Weekly goal**: 3h 00m of 10h goal, 30% ring, rolling 7 days 13–19 Dec 2026, 7 hr left.
- **Smart alerts** list all three live alerts:
  - red **"You haven't studied Science for 3 days. Time to revise it!"** (date-based, exact text from the brief) with a *Log Science* button;
  - amber **"You're 7 hours short of this week's target."** (computed from the rolling week);
  - neutral **"Science is your lowest-confidence subject at 2.0/5."** (*Across 3 sessions · lowest rating 2/5*).
- **Where time went** chart: Maths 1h 10m (39%), English 55m (31%), Computer Science 30m (17%), Science 25m (14%).
- **Today's Focus** card: eyebrow *TODAY'S FOCUS*, badge **Rule-based coach**, title *"Give Science 60 minutes today."*, 60 MIN TODAY tile, reason line and *Start focus timer* / *Log it instead* buttons.
- The cursor is a rendered overlay added during recording; every hover, scroll and page state is genuine app output.

### 0:42 — Logging Science from an alert (25.5 s clip)

> Let's do it. Log Science from the alert: thirty minutes, confidence four out of five. Save. Instantly, the Science alert flips to a green, 'Science is fresh'. The shortfall recalculates to six hours thirty minutes. Totals, chart, and confidence all update, and the pill switches from sample data to saved locally.

**On screen (real app):**
- Clicks **Log Science** on the Science alert → the *Log session* dialog opens with **Subject "Science"** and today's date already filled.
- Types **30** into Minutes, picks confidence **4** (*Solid*), clicks **Save session**.
- On save, in one frame: toast *"Session logged: 30 min of Science."*, Science alert becomes green **"Science is fresh — you studied it today. Keep it up!"**, shortfall becomes **"You're 6 hours 30 minutes short of this week's target."** (3 hr 30 min logged, 6 hr 30 min to go), ring and bar rise **30% → 35%** (3h 30m of 10h), Science's bar grows (25m → 55m), Science average confidence is now 2.5/5 over 4 sessions, and the header pill switches **Sample data → Saved locally** (written to `localStorage`).
- Cursor hovers the green Science alert, the recomputed shortfall alert, the Science bar in the chart, and the *Saved locally* pill at the top.

### 1:08 — History: edit, delete, Undo, filters (15.7 s clip)

> Edit any entry in place. Delete asks first, and Undo brings it straight back. Filter by subject, or tap Last seven days — and a backwards date range explains itself, instead of showing a blank table.

**On screen (real app, 12 sessions, 3h 30m):**
- **Edit:** clicks the pencil on the newest row (today, Science, 30 min, 4/5) → the same form opens pre-filled → changes Minutes 30 → **35** → **Save changes**; the row immediately reads 35 min and totals update.
- **Delete + Undo:** clicks the bin on that row → *Delete this session?* confirmation → confirms → row disappears with toast *"Deleted Science · 35 min"* and an **Undo** button. Cursor clicks **Undo** → toast *"Session restored."* and the row is back.
- **Filters:** chooses **Science** in the subject dropdown → *4 of 12* rows (all four Science sessions); keeps Science selected and taps **Last 7 days** → *2 of 12* (today's 35 min and 16 Dec's 25 min); clicks **Clear filters** → back to 12 sessions; sets **From = today, To = yesterday** → inline notice *"From is after To. Flip the dates to bring your sessions back."* and a dedicated empty state *"That date range is backwards."* with the explanation *"The 'From' date comes after the 'To' date. Adjust either one, or clear filters to see every session."* and a **Clear all filters** button.

### 1:25 — Weekly goal: 3 hours, then 4 hours (14.9 s clip)

> Goals change. Set the weekly target to three hours, and progress hits one hundred percent, with confetti and a green goal alert. The ring never shows one hundred percent, until the target is truly met.

**On screen (real app, 12 sessions, 3h 30m logged, Science fresh):**
- **Edit goal** opens the goal dialog showing 10 hours; types **3** and saves.
- Because 3h 30m already exceeds 3h: ring and bar read **100%** (100% OF GOAL / 100% of weekly target), card says *"Target met — 30 min above your 3h goal."*, confetti fires, toast *"Goal set to 3h — target met!"*, and the shortfall alert is replaced by the green **"Weekly target hit — and then some!"** alert (*"You've logged 3 hr 30 min against your 3h goal (30 min extra)."*). Today's Focus switches to *"Protect your lead: review Science for 25 minutes."*
- To prove the 100 % rule is real, the cursor reopens **Edit goal**, raises the goal to **4** hours and saves: the ring drops to **87%** (3h 30m of 4h, *30 min left to hit your 4h target.*), the amber **"You're 30 minutes short of this week's target."** alert returns, Today's Focus becomes *"Give Science 15 minutes today."*, and the toast reads *"Weekly goal set to 4h."*

### 1:40 — Focus timer + Revision Radar (17.9 s clip)

> Need momentum? Start a focus sprint from Today's Focus. Finish it, hear the chime, pick confidence, and log the session in one tap. Revision Radar then spots subjects going quiet, or feeling shaky, so nothing slips for long.

**On screen (real app, fresh sample state, 11 sessions, Science last studied 3 days ago):**
- Clicks **Start focus timer** in Today's Focus → the page scrolls to Focus timer, which is now running a **60-minute Science** sprint (*Focusing*, coral countdown ring).
- A dark pill above the timer card, **"Timer fast-forwarded for this demo"**, appears just before the countdown completes. The recorder briefly overrides `Date.now` (+65 minutes) so the *real* timer completion path runs; it is restored right after logging. **This is the only non-real-time interaction in the video and it is labelled on screen.**
- Countdown reaches **00:00** (*Complete*, teal ring) — the app plays its completion chime (three sine tones) at this moment; the same tones are synthesised into the soundtrack at the matching timestamp.
- Picks confidence **2** (*Shaky*) and clicks **Log completed session** → toast *"Logged 1 hr of Science from your focus timer."*, the 60-minute Science session joins today's log (12 sessions, 4h 00m in the rolling week), the timer resets to 60:00 *Ready*.
- Scrolls to **Revision Radar**: *3 flagged* — History (*Quiet 12 days*), Computer Science (*Quiet 4 days*), Science (*Avg confidence 2.0/5*), with the footnote *"Quiet 3+ days or below 2.5 avg confidence."* The cursor moves over the three rows.

### 1:59 — On your phone (17.2 s clip + 0.30 s extra hold)

> On your phone, the same dashboard becomes a bottom-sheet planner, with stacked history cards. Everything is stored in your browser: no account, no tracking, no server. Export a backup file any time; clearing data starts fresh.

**On screen (real app, 390×844 mobile viewport recorded in Chrome, composited inside the phone illustration):**
- Left column of the backdrop: *ON YOUR PHONE* chip, headline **"Your pocket study coach"**, *"The same warm dashboard becomes a bottom-sheet planner with stacked history cards, from 320px up."*, and three rows — *Everything lives in your browser (localStorage)*, *No account. No tracking. No server. (zero network calls)*, *Export a JSON backup — or clear and start fresh (anytime)*.
- Inside the phone, starting from sample data: hovers **Sample data**; scrolls to smart alerts and hovers the Science alert; scrolls to **Study log** with stacked session cards (11 sessions) and hovers cards; taps the coral **+** button → the *Log session* bottom sheet slides up → taps **Cancel**.
- Taps **+** again and fills the bottom sheet for real: types **Science**, **30** minutes, picks confidence **4**, taps **Save session**. Sheet closes, toast shows, pill flips **Saved locally**, count becomes **12 sessions**; scrolls to top showing the updated dashboard (3h 30m of 10h, 35%, Science fresh, shortfall 6h 30m). The data pill turns green.
- Taps the **Saved locally** pill → *Private by design* data dialog (bottom sheet). Status line: *"Saved in this browser only - 12 sessions stored. Nothing leaves this device."* Cursor hovers **Export a backup** and clicks it → status updates to *"Backup downloaded as studysprint-backup-2026-12-19.json. Keep it somewhere safe."* and the toast confirms the download.
- Taps **Clear everything** → **Clear everything?** confirmation (*"This removes every study session, resets your weekly goal to 10 hours and clears the exam countdown. It can't be undone — export a backup first if you need one."*) → taps the red **Clear everything**.
- Fresh-planner state held on screen for ~1.4 s before the fade-out: pill *Saved locally*, toast *"Everything cleared — your fresh planner is ready."*, goal 0m of 10h (0%), Science alert back to **"You haven't studied Science for 3 days. Time to revise it!"**, shortfall **"You're 10 hours short of this week's target."**, empty chart, focus and radar.
- The 390×844 recording is masked to a rounded rectangle (306×662) and placed at (841, 29) over the phone backdrop; the whole composite eases in from paper (0.24 s) and pushes in 1.000→1.020 gently.

### 2:17 — Outro (18.4 s clip)

> StudySprint is free and private at its core. Next: Pro adds encrypted sync and an AI coach, and a consent-based institution tier offers aggregate insights. Log it, spot the gap, sprint on it. Try StudySprint at the link below.

**On screen (2:17.90–2:37.70):** dark ink-green card, wordmark, chip *PRIVACY-FIRST · BUILT FOR IAIB 2026*, headline **"Log it. Spot the gap. Sprint on it."**, subtitle *"A free, local-first planner today — and a trust-first study companion tomorrow."* Three cards:
- **Free · Local** *(LIVE NOW)* — dashboard, smart alerts, Today's Focus, focus timer, Revision Radar, history and JSON export. No account, no tracking, no server.
- **Pro · Sync + AI coach** *(ROADMAP)* — end-to-end encrypted backup across phone and laptop, plus an explicitly labelled AI coach that turns your own log into a weekly plan.
- **Institutions** *(OPT-IN)* — consent-based, aggregate study-habit insights for schools and coaching centres — never individual surveillance by default.

Bottom bar: *TRY IT NOW — FREE, NO LOGIN* `kalp12265.github.io/studysprint`; *github.com/kalp12265/studysprint*; *MIT License · Fictional sample data · Built with OpenCode + DeepSeek V4.1 Flash*. Motion: 1.022→1.000 settle, 0.45 s fade-in from paper, last 0.70 s fades to dark (8, 15, 13).

> **Roadmap honesty:** the outro's *Pro* and *Institutions* cards are explicitly tagged **ROADMAP** and **OPT-IN**. Only the Free · Local card is marked **LIVE NOW**, matching this repository.

---

## How the video was made

1. **Narration first.** Eight clips were generated with `edge-tts` 7.4.2 (`en-IN-NeerjaNeural`, +4 %) — one per scene — and word-level timings were saved to drive every cursor move and scroll in the recordings. No human voice was recorded.
2. **Artwork stills.** The title card, outro card and phone backdrop (with the phone illustration drawn in code) were authored as small HTML/CSS pages, rendered in headless Chrome at 1280×720 and saved as PNGs.
3. **Real app recordings.** Six scenes were captured from the live app running in local Chrome with Playwright:
   - five desktop scenes at **1280×720** (25 fps VP9 recordings);
   - the phone scene at **390×844**, then composited into the phone frame.
   A small rendered cursor and click ripple are overlaid; a magenta sync marker at the start of every raw clip lets the assembler locate each clip's timeline zero precisely. Scenes were trimmed from that marker against the narration cue timings, resampled to 30 fps and padded with a short hold (plus an extra 0.30 s hold at the end of the phone scene so the cleared-planner state is readable).
4. **Assembly (Python 3.12 script, kept outside the repo as a machine-specific authoring helper).** Pillow/numpy generate title, outro and phone-composite frames; the desktop scenes are colour-converted to BT.709 yuv420p; segments are concatenated in stream copy and muxed (`+faststart`) with the audio.
5. **Audio.** The eight narration clips were delayed to each scene start with FFmpeg `adelay`/`amix`. The app's timer chime (same three frequencies, 0.16 s stagger and exponential envelope shape as `playTimerChime()` in `js/app.js`) was synthesised and placed at 106.79 s where the timer completes. The mix was measured with `loudnorm` (−21.19 LUFS), gained +5.19 dB and limited at −1.3 dBFS → **−16.1 LUFS, −1.2 dBTP**, encoded AAC-LC 192 kbps at 48 kHz stereo. No music, no third-party sounds.
6. **QA.** ffprobe confirmed 4,731 frames, constant 30 fps, all 8 scene boundaries on keyframes, 157.70 s; decoded audio showed speech onsets aligned within 0.14–0.15 s in every scene and silence at cuts; frame-by-frame contact sheets were reviewed for every scene, the phone composite's edges and the fades.

### Tools and AI used for the video

- **OpenCode** agent harness with **DeepSeek V4.1 Flash** — wrote the script, scene-recording scripts, still artwork and assembly pipeline, and ran the QA.
- **Playwright** (Python) driving **Google Chrome** — screen-recorded the real app and produced QA frames.
- **edge-tts 7.4.2** — synthetic narration (`en-IN-NeerjaNeural`, +4 %). No human voice was cloned or recorded; no music or stock footage is used.
- **FFmpeg 9.0.2** — timing, resampling, colour conversion, compositing, loudness normalisation, H.264/AAC encoding and muxing.
- **Python 3.12 + Pillow + numpy** — title/outro/phone artwork frames, compositing and chime synthesis.
- **OpenCode browse** — used in the owner's own signed-in Chrome to create the GitHub repository, enable GitHub Pages, upload this video to the owner's **Google Drive** and set link sharing to *Anyone with the link → Viewer* (it was also uploaded to the owner's YouTube channel as an unlisted backup). No account credentials are stored in the repository.
- **GitHub CLI (`gh`)** — created the Pages build configuration and checked workflow runs.

### Honesty notes (also stated in the video description)

- All study sessions, confidence scores, exam name and dates are **fictional sample data** generated relative to the recording date (19 December 2026).
- The **only** sped-up interaction is the focus timer in the 1:40 scene (`+65 min` to `Date.now` for under a second, labelled **"Timer fast-forwarded for this demo"** on screen, restored immediately). Every other save, edit, delete, undo, filter, goal change, export and clear is the real app responding in real time.
- Title, outro and phone backdrop are designed HTML stills; the app footage is not composited or animated by hand.
- "AI" appears only as a **future Pro roadmap item** in the outro; the coach shown in the product is labelled **Rule-based coach**.
- The narration is synthetic, the chime is the app's own completion sound, and there is no background music.
