"""
StudySprint end-to-end browser checks (15 scenarios: pages/routing, desktop, mobile,
fullscreen, and storage failure modes).

These are the checks that were run locally against the app and then against the live GitHub Pages
URL. They are kept in the repository for transparency; they are NOT part of `npm test` because they
need a browser and Python Playwright.

Setup:
    pip install playwright
    # uses the installed Google Chrome via channel="chrome"; set STUDYSPRINT_CHANNEL=msedge to use Edge

Run (against a local server or the live site):
    python -m http.server 4173 --bind 127.0.0.1
    python tests/e2e_browser.py
    STUDYSPRINT_URL=https://kalp12265.github.io/studysprint/ python tests/e2e_browser.py
"""
import json
import os
import re
import tempfile
from datetime import date, timedelta
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = os.environ.get("STUDYSPRINT_URL", "http://127.0.0.1:4173/")
CHANNEL = os.environ.get("STUDYSPRINT_CHANNEL", "chrome")
TODAY = date.today()
TODAY_KEY = TODAY.isoformat()
YESTERDAY_KEY = (TODAY - timedelta(days=1)).isoformat()
FUTURE_KEY = (TODAY + timedelta(days=1)).isoformat()
OLD_KEY = (TODAY - timedelta(days=400)).isoformat()
OUT = Path(tempfile.mkdtemp(prefix="studysprint-e2e-"))


def check(cond, msg):
    if not cond:
        raise AssertionError(msg)


def text(locator):
    return locator.inner_text().strip()


def alert_titles(page):
    return [s.strip() for s in page.locator("#alertsMount .alert-title").all_inner_texts()]


def wait_dialog_closed(page, dialog_id):
    page.wait_for_function("(id) => { const d = document.getElementById(id); return !d || !d.open; }", arg=dialog_id)


def open_add(page):
    page.locator("#headerAddBtn").click()
    page.locator("#sessionDialog[open]").wait_for()


def go(page, route):
    page.locator(f'.view-tab[data-route="{route}"]').click()
    page.wait_for_function(
        """(r) => {
          const v = document.querySelector('[data-view="' + r + '"]');
          const t = document.querySelector('.view-tab[data-route="' + r + '"]');
          return v && !v.hidden && t && t.getAttribute('aria-current') === 'page' && location.hash === '#/' + r;
        }""",
        arg=route,
    )


def choose_confidence(page, n):
    page.locator("#sessionForm .confidence-option").nth(n - 1).click()


def fill_session(page, subject=None, minutes=None, confidence=None, date_value=None):
    # Let the dialog/sheet entry animation settle before typing; on mobile the moving
    # sheet can otherwise cause Playwright's fill to land in the previously focused field.
    page.wait_for_function(
        "() => { const d = document.getElementById('sessionDialog'); return !d || d.getAnimations().every(a => a.playState === 'finished'); }"
    )
    if date_value is not None:
        page.locator("#sessionDate").fill(date_value)
    if subject is not None:
        page.locator("#sessionSubject").fill(subject)
    if minutes is not None:
        page.locator("#sessionMinutes").fill(str(minutes))
    if confidence is not None:
        choose_confidence(page, confidence)


def save_session(page):
    page.locator("#sessionSubmitBtn").click()


def row_by_text(page, subject, minutes_label=None):
    rows = page.locator("#historyContent tbody tr")
    result = rows.filter(has=page.locator(".subject-tag b", has_text=re.compile("^" + re.escape(subject) + "$")))
    if minutes_label is not None:
        result = result.filter(has=page.locator(".minutes-value", has_text=minutes_label))
    return result


def saved_state(page):
    return page.evaluate("JSON.parse(localStorage.getItem('studysprint.v1'))")


with sync_playwright() as p:
    browser = p.chromium.launch(channel=CHANNEL, headless=True)
    ctx = browser.new_context(viewport={"width": 1440, "height": 1000}, accept_downloads=True)
    page = ctx.new_page()
    errors = []
    page.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    downloads = []
    page.on("download", lambda d: downloads.append(d))

    # ---------------------------------------------------------------- initial
    page.goto(URL, wait_until="networkidle")
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(500)
    print("1. Initial sample dashboard")
    check(page.evaluate("location.hash") == "#/overview", "default hash overview")
    check(page.locator("#view-overview").is_visible(), "overview page visible")
    check(not page.locator("#view-sprint").is_visible() and not page.locator("#view-log").is_visible(), "other pages hidden")
    titles = alert_titles(page)
    check(titles[0] == "You haven’t studied Science for 3 days. Time to revise it!", titles[0])
    check(titles[1] == "You’re 7 hours short of this week’s target.", titles[1])
    check("Science is your lowest-confidence subject at 2.0/5." == titles[2], titles[2])
    check("Last Science session was 3 days ago — one session clears this." in text(page.locator("#alertsMount")), "supporting science days")
    check("minutes ago" not in text(page.locator("#alertsMount")), "science supporting should say days")
    check(text(page.locator("#dataPillLabel")) == "Sample data", "pill")
    check("30%" in text(page.locator("#goalMount")), "goal 30")
    check(text(page.locator("#focusMount")).count("Give Science 60 minutes today.") == 1, "focus title")
    check(page.locator("#chartMount .bar-row").count() == 4, "chart rows 4")
    go(page, "sprint")
    check(page.locator("#radarMount .radar-item").count() == 3, "radar 3")
    check("12" in text(page.locator("#rhythmMount .exam-days")), "exam 12")
    go(page, "log")
    check(text(page.locator("#historyCount")) == "11 sessions", "count")
    check(page.locator("#historyContent tbody tr").count() == 11, "rows 11")
    go(page, "overview")
    state_disk = saved_state(page)
    check(len(state_disk["sessions"]) == 11 and state_disk["meta"]["isDemo"] is True, "sample persisted")
    check(page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), "no horizontal overflow desktop")
    check(not errors, f"console errors: {errors}")
    print("   PASS")

    # ---------------------------------------------------------------- alerts clear + validation
    print("2. Alert action, session validation, alert updates")
    page.locator("#alertsMount .alert-action").first.click()
    page.locator("#sessionDialog[open]").wait_for()
    check(page.locator("#sessionSubject").input_value() == "Science", "prefilled Science")
    check(page.locator("#sessionDate").input_value() == TODAY_KEY, "prefilled today")
    check(page.locator("#sessionMinutes").input_value() == "", "minutes blank")
    save_session(page)
    page.locator("#err-minutes").wait_for(state="visible")
    check("Add how many minutes you studied." == text(page.locator("#err-minutes")), "minutes required message")
    check("Rate your confidence from 1 to 5." == text(page.locator("#err-confidence")), "confidence required message")
    check(page.locator("#sessionDialog").evaluate("d => d.open"), "dialog stays open after invalid")
    fill_session(page, minutes=20, confidence=2)
    check(not page.locator("#err-minutes").is_visible(), "error clears on input")
    save_session(page)
    wait_dialog_closed(page, "sessionDialog")
    titles = alert_titles(page)
    check(titles[0] == "Science is fresh — you studied it today. Keep it up!", titles[0])
    check(titles[1] == "You’re 6 hours 40 minutes short of this week’s target.", titles[1])
    check(titles[0] != "You haven’t studied Science for 3 days. Time to revise it!", "old science alert gone")
    check(text(page.locator("#historyCount")) == "12 sessions", "12 sessions")
    check(text(page.locator("#dataPillLabel")) == "Saved locally", "pill saved")
    check(saved_state(page)["meta"]["isDemo"] is False, "demo false after mutation")
    check("3h 20m" in text(page.locator("#goalMount")), "total 3h20")
    check("Science" in text(page.locator("#chartMount")) and "45 min" in text(page.locator("#chartMount")), "chart Science 45")
    check("View" not in text(page.locator("#toast")), "toast")
    print("   PASS")

    # persistence reload
    page.reload(wait_until="networkidle")
    page.wait_for_timeout(300)
    check(text(page.locator("#historyCount")) == "12 sessions", "12 sessions after reload")
    check(alert_titles(page)[0].startswith("Science is fresh"), "fresh after reload")
    check(text(page.locator("#dataPillLabel")) == "Saved locally", "saved pill after reload")
    print("   reload persistence PASS")

    # edit session
    print("3. Edit session")
    go(page, "log")
    row = row_by_text(page, "Science", "20 min").filter(has=page.locator(".date-main", has_text="Today")).first
    row.locator('[data-action="edit-session"]').click()
    page.locator("#sessionDialog[open]").wait_for()
    check(text(page.locator("#sessionDialogTitle")) == "Edit study session", "edit title")
    check(page.locator("#sessionMinutes").input_value() == "20", "edit minutes prefilled")
    check(page.locator('#sessionForm input[name="confidence"][value="2"]').is_checked(), "edit confidence prefilled")
    fill_session(page, minutes=30, confidence=4)
    check(text(page.locator("#sessionSubmitBtn")) == "Save changes", "edit submit label")
    save_session(page)
    wait_dialog_closed(page, "sessionDialog")
    check("Session updated." in text(page.locator("#toast")), "update toast")
    row = row_by_text(page, "Science", "30 min").filter(has=page.locator(".date-main", has_text="Today")).first
    check(row.count() == 1, "edited row 30 min")
    check("4/5" in text(row), "edited row confidence 4/5")
    check("3h 30m" in text(page.locator("#goalMount")), "total 3h30")
    check("55 min" in text(page.locator("#chartMount")), "Science 55 min on chart")
    check("You’re 6 hours 30 minutes short of this week’s target." == alert_titles(page)[1], alert_titles(page)[1])
    print("   PASS")

    # delete + cancel + undo + delete
    print("4. Delete, cancel, undo, and alert return")
    go(page, "log")
    row = row_by_text(page, "Science", "30 min").filter(has=page.locator(".date-main", has_text="Today")).first
    row.locator('[data-action="delete-session"]').click()
    page.locator("#confirmDialog[open]").wait_for()
    check("Delete this session?" == text(page.locator("#confirmTitle")), "confirm title")
    page.locator("#confirmCancelBtn").click()
    wait_dialog_closed(page, "confirmDialog")
    check(page.locator("#historyContent tbody tr").count() == 12, "cancel keeps row")
    row.locator('[data-action="delete-session"]').click()
    page.locator("#confirmDialog[open]").wait_for()
    page.locator("#confirmOkBtn").click()
    wait_dialog_closed(page, "confirmDialog")
    check(page.locator("#historyContent tbody tr").count() == 11, "delete reduces rows")
    check("Deleted Science · 30 min." in text(page.locator("#toast")), "delete toast")
    check(page.locator("#toastAction").is_visible(), "undo button visible")
    check(alert_titles(page)[0] == "You haven’t studied Science for 3 days. Time to revise it!", "science alert returns")
    check(alert_titles(page)[1] == "You’re 7 hours short of this week’s target.", "shortfall returns")
    check(text(page.locator("#dataPillLabel")) == "Saved locally", "still saved locally not demo")
    page.locator("#toastAction").click()
    page.wait_for_timeout(150)
    check(page.locator("#historyContent tbody tr").count() == 12, "undo restores row")
    check(text(page.locator("#toastText")) == "Session restored.", "restored toast")
    check(alert_titles(page)[0].startswith("Science is fresh"), "fresh returns after undo")
    row = row_by_text(page, "Science", "30 min").filter(has=page.locator(".date-main", has_text="Today")).first
    row.locator('[data-action="delete-session"]').click()
    page.locator("#confirmDialog[open]").wait_for()
    page.locator("#confirmOkBtn").click()
    wait_dialog_closed(page, "confirmDialog")
    check(page.locator("#historyContent tbody tr").count() == 11, "deleted again")
    check(alert_titles(page)[0] == "You haven’t studied Science for 3 days. Time to revise it!", "alert active after final delete")
    print("   PASS")

    # ---------------------------------------------------------------- validation
    print("5. Form validation (date, subject, minutes, confidence, daily cap)")
    go(page, "log")
    open_add(page)
    save_session(page)
    page.locator("#err-subject").wait_for(state="visible")
    check(text(page.locator("#err-subject")) == "Add the subject you studied.", "subject required")
    check(text(page.locator("#err-minutes")) == "Add how many minutes you studied.", "minutes required")
    check(text(page.locator("#err-confidence")) == "Rate your confidence from 1 to 5.", "confidence required")
    check(page.locator("#err-date").is_hidden(), "date default valid")
    # future + bad fields
    fill_session(page, date_value=FUTURE_KEY, subject="A" * 41, minutes="0.5")
    page.locator("#sessionSubject").evaluate("(el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }", "A" * 41)
    check(len(page.locator("#sessionSubject").input_value()) == 41, "len 41 set for test")
    save_session(page)
    page.wait_for_timeout(100)
    check(text(page.locator("#err-date")) == "Study date can’t be in the future.", text(page.locator("#err-date")))
    check("Keep the subject under 40 characters." == text(page.locator("#err-subject")), text(page.locator("#err-subject")))
    check("Use whole minutes only." == text(page.locator("#err-minutes")), text(page.locator("#err-minutes")))
    check("Rate your confidence from 1 to 5." == text(page.locator("#err-confidence")), "confidence still required")
    # too old
    fill_session(page, date_value=OLD_KEY, subject="Maths", minutes="45")
    choose_confidence(page, 5)
    save_session(page)
    page.wait_for_timeout(100)
    check("Pick a date within the last year." == text(page.locator("#err-date")), text(page.locator("#err-date")))
    # minutes out of range
    fill_session(page, date_value=TODAY_KEY, minutes="1441")
    save_session(page)
    page.wait_for_timeout(100)
    check("Enter between 1 and 1,440 minutes." == text(page.locator("#err-minutes")), text(page.locator("#err-minutes")))
    # cumulative cap: today already has Maths 45 -> 1400 makes 1445
    fill_session(page, minutes="1400")
    save_session(page)
    page.wait_for_timeout(100)
    check("That would make 24 hr 5 min in one day. Keep each day to 24 hours or less." == text(page.locator("#err-minutes")), text(page.locator("#err-minutes")))
    check(page.locator("#sessionDialog").evaluate("d => d.open"), "dialog still open")
    # quick chips
    page.locator('#sessionSubjectChips [data-subject-preset="Science"]').click()
    check(page.locator("#sessionSubject").input_value() == "Science", "subject chip")
    page.locator('#sessionForm [data-minutes="25"]').click()
    check(page.locator("#sessionMinutes").input_value() == "25", "minutes chip")
    page.locator('#sessionForm [data-date-offset="1"]').click()
    check(page.locator("#sessionDate").input_value() == YESTERDAY_KEY, "yesterday chip")
    check(page.locator('#sessionForm [data-minutes="25"]').get_attribute("aria-pressed") == "true", "chip pressed")
    # save valid session: Science yesterday 25 min confidence 3
    choose_confidence(page, 3)
    save_session(page)
    wait_dialog_closed(page, "sessionDialog")
    check(page.locator("#historyContent tbody tr").count() == 12, "new session saved")
    new_row = page.locator("#historyContent tbody tr").filter(has=page.locator(".date-main", has_text="Yesterday")).filter(has=page.locator(".subject-tag b", has_text=re.compile("^Science$"))).first
    check(new_row.count() == 1 and "25 min" in text(new_row) and "3/5" in text(new_row), "new row content")
    # Science studied yesterday clears alert (not fresh today, but within 2 days)
    check(alert_titles(page)[0] == "Science is fresh — last studied yesterday. Momentum looks good.", alert_titles(page)[0])
    print("   PASS")

    # ---------------------------------------------------------------- goal
    print("6. Weekly goal validation and updates")
    go(page, "overview")
    page.locator('#goalMount [data-action="edit-goal"]').click()
    page.locator("#goalDialog[open]").wait_for()
    check(page.locator("#goalHours").input_value() == "10", "goal prefilled")
    page.locator("#goalHours").fill("")
    page.locator("#goalForm button[type=submit]").click()
    check(text(page.locator("#err-hours")) == "Enter a weekly goal in hours.", text(page.locator("#err-hours")))
    page.locator("#goalHours").fill("0.2")
    page.locator("#goalForm button[type=submit]").click()
    check("Set a goal between 0.5 and 168 hours a week." == text(page.locator("#err-hours")), text(page.locator("#err-hours")))
    page.locator("#goalHours").fill("200")
    page.locator("#goalForm button[type=submit]").click()
    check("Set a goal between 0.5 and 168 hours a week." == text(page.locator("#err-hours")), "goal max")
    page.locator('#goalForm [data-goal="6"]').click()
    check(page.locator("#goalHours").input_value() == "6", "goal chip")
    page.locator("#goalForm button[type=submit]").click()
    wait_dialog_closed(page, "goalDialog")
    # total currently 195 min (180 + 30 - 30 + 25 - 0? let's compute from alert)
    titles = alert_titles(page)
    # After add 25 to the sample's 180: total 205 min = 3h25; goal 6h => remaining 155 = 2h35
    check(titles[1] == "You’re 2 hours 35 minutes short of this week’s target.", titles[1])
    goal_text = text(page.locator("#goalMount"))
    check("3h 25m" in goal_text and "of 6h goal" in goal_text, goal_text)
    check("Weekly goal set to 6h." in text(page.locator("#toast")), text(page.locator("#toast")))
    check(saved_state(page)["settings"]["weeklyGoalHours"] == 6, "goal saved")
    # lower below current -> celebration + complete state
    page.locator('#goalMount [data-action="edit-goal"]').click()
    page.locator("#goalDialog[open]").wait_for()
    page.locator("#goalHours").fill("2")
    page.locator("#goalForm button[type=submit]").click()
    wait_dialog_closed(page, "goalDialog")
    check("is-complete" in page.locator("#goalMount .goal-card").get_attribute("class"), "goal complete class")
    check("100%" in text(page.locator("#goalMount")), "goal 100")
    check(alert_titles(page)[1] == "Weekly target hit — and then some!", alert_titles(page)[1])
    check("Goal set to 2h — target met!" in text(page.locator("#toastText")), text(page.locator("#toastText")))
    # restore goal to 10h for later tests (205 min total -> 395 remaining = 6h35)
    page.locator('#goalMount [data-action="edit-goal"]').click()
    page.locator("#goalDialog[open]").wait_for()
    page.locator("#goalHours").fill("10")
    page.locator("#goalForm button[type=submit]").click()
    wait_dialog_closed(page, "goalDialog")
    check(alert_titles(page)[1] == "You’re 6 hours 35 minutes short of this week’s target.", alert_titles(page)[1])
    print("   PASS")

    # ---------------------------------------------------------------- history filters
    print("7. History search, subject, date range, Last 7 days, invalid range")
    go(page, "log")
    check(page.locator("#historyContent tbody tr").count() == 12, "12 rows before filters")
    page.locator("#filterSearch").fill("SCI")
    check(page.locator("#historyContent tbody tr").count() == 6, "search sci matches Science + Computer Science 6 rows")
    check(text(page.locator("#historyCount")) == "6 of 12", text(page.locator("#historyCount")))
    check("SCI" in text(page.locator("#filterSummary")), "summary query")
    page.locator("#filterSubject").select_option(label="Maths")
    page.locator("#historyContent .filter-empty").wait_for()
    check("No sessions match these filters." == text(page.locator("#historyContent .filter-empty h3")), "filter empty")
    page.locator("#historyContent .filter-empty button").click()
    check(page.locator("#historyContent tbody tr").count() == 12, "clear from empty state")
    check(page.locator("#filterSearch").input_value() == "" and page.locator("#filterSubject").input_value() == "all", "filters reset")
    # subject only
    page.locator("#filterSubject").select_option(label="Maths")
    check(page.locator("#historyContent tbody tr").count() == 3, "maths 3 rows")
    page.locator("#clearFiltersBtn").click()
    # Last 7 days
    page.locator("#last7Btn").click()
    check(page.locator("#last7Btn").get_attribute("aria-pressed") == "true", "last7 pressed")
    check(page.locator("#filterFrom").input_value() == (TODAY - timedelta(days=6)).isoformat(), "last7 from")
    check(page.locator("#filterTo").input_value() == TODAY_KEY, "last7 to")
    week_count = page.locator("#historyContent tbody tr").count()
    check(text(page.locator("#historyCount")) == f"{week_count} of 12", "last7 count badge")
    check(week_count == 7, f"expected 7 rows in last 7 days, got {week_count}")
    # toggle off
    page.locator("#last7Btn").click()
    check(page.locator("#last7Btn").get_attribute("aria-pressed") == "false", "last7 off")
    check(page.locator("#historyContent tbody tr").count() == 12, "back to 12")
    # invalid range
    page.locator("#filterFrom").fill(TODAY_KEY)
    page.locator("#filterTo").fill(YESTERDAY_KEY)
    page.locator("#filterNotice").wait_for(state="visible")
    check("“From” is after “To”." in text(page.locator("#filterNotice")), "invalid range notice")
    check("That date range is backwards." == text(page.locator("#historyContent .filter-empty h3")), "invalid empty title")
    page.locator("#clearFiltersBtn").click()
    check(page.locator("#historyContent tbody tr").count() == 12, "cleared invalid range")
    print("   PASS")

    # ---------------------------------------------------------------- timer
    print("8. Focus timer: presets, pause/resume, reset, finish, log, focus integration")
    go(page, "sprint")
    page.locator("#timerMount .timer-card").scroll_into_view_if_needed()
    check(page.locator("#timerMount .timer-card").get_attribute("class") == "card timer-card", "timer initial class")
    page.locator('#timerMount [data-action="timer-preset"][data-minutes="45"]').click()
    check(text(page.locator("#timerDisplay")) == "45:00", text(page.locator("#timerDisplay")))
    page.locator("#timerSubject").select_option(label="Maths")
    page.locator('#timerMount [data-action="timer-toggle"]').click()
    check("is-running" in page.locator("#timerMount .timer-card").get_attribute("class"), "running class")
    check(text(page.locator("#timerMount .timer-status")) == "Focusing", "status focusing")
    check(page.locator("#timerSubject").is_disabled(), "subject locked while running")
    check(page.locator('#timerMount [data-action="timer-preset"][data-minutes="25"]').is_disabled(), "presets locked while running")
    page.wait_for_timeout(1150)
    disp = text(page.locator("#timerDisplay"))
    check(disp in ("44:59", "44:58"), f"timer ticking, got {disp}")
    page.locator('#timerMount [data-action="timer-toggle"]').click()
    check("is-paused" in page.locator("#timerMount .timer-card").get_attribute("class"), "paused class")
    paused_disp = text(page.locator("#timerDisplay"))
    page.wait_for_timeout(1100)
    check(text(page.locator("#timerDisplay")) == paused_disp, "paused timer frozen")
    check("Resume" in text(page.locator('#timerMount [data-action="timer-toggle"]')), "resume label")
    # reset while paused
    page.locator('#timerMount [data-action="timer-reset"]').click()
    check("is-paused" not in page.locator("#timerMount .timer-card").get_attribute("class"), "reset idle")
    check(text(page.locator("#timerDisplay")) == "45:00", "reset to 45:00")
    # start again and fast-forward to finish
    page.evaluate("window.__realDateNow = Date.now.bind(Date);")
    page.locator('#timerMount [data-action="timer-toggle"]').click()
    page.evaluate("window.__jump = 47 * 60 * 1000; Date.now = () => window.__realDateNow() + window.__jump;")
    page.wait_for_selector("#timerMount .timer-card.is-finished", timeout=4000)
    check(text(page.locator("#timerMount .timer-status")) == "Complete", "complete status")
    check(text(page.locator("#timerDisplay")) == "00:00", "finished display")
    check(page.locator('#timerMount .score-btn[data-score="3"]').get_attribute("aria-pressed") == "true", "default confidence 3")
    page.locator('#timerMount .score-btn[data-score="4"]').click()
    check(page.locator('#timerMount .score-btn[data-score="4"]').get_attribute("aria-pressed") == "true", "confidence 4 selected")
    check("Focus session complete" in text(page.locator("#toastText")), "complete toast")
    before_rows = page.locator("#historyContent tbody tr").count()
    page.locator('#timerMount [data-action="timer-log"]').click()
    page.wait_for_timeout(200)
    page.evaluate("Date.now = window.__realDateNow;")
    check(page.locator("#historyContent tbody tr").count() == before_rows + 1, "timer log adds row")
    logged = row_by_text(page, "Maths", "45 min").filter(has=page.locator(".date-main", has_text="Today"))
    check(logged.count() >= 1, "logged timer row exists")
    check("Logged 45 min of Maths from your focus timer." in text(page.locator("#toastText")), text(page.locator("#toastText")))
    check(text(page.locator("#timerDisplay")) == "45:00", "timer resets after log")
    check(text(page.locator("#timerMount .timer-status")) == "Ready", "timer ready after log")
    # goal shortfall updated: 205 + 45 = 250 -> 4h10, remaining 350 min = 5h50
    check(alert_titles(page)[1] == "You’re 5 hours 50 minutes short of this week’s target.", alert_titles(page)[1])
    # focus card log-it-instead prefill (Overview)
    go(page, "overview")
    focus_btn = page.locator('#focusMount [data-action="log-focus"]')
    focus_mins = focus_btn.get_attribute("data-minutes")
    focus_subject = focus_btn.get_attribute("data-subject")
    focus_btn.click()
    page.locator("#sessionDialog[open]").wait_for()
    check(page.locator("#sessionSubject").input_value() == focus_subject, "log-focus prefilled subject")
    check(page.locator("#sessionMinutes").input_value() == focus_mins, "log-focus prefilled minutes")
    page.locator('#sessionDialog [data-close-dialog]').first.click()
    wait_dialog_closed(page, "sessionDialog")
    # start focus timer from Today's Focus: switches to the Sprint page automatically
    page.locator('#focusMount [data-action="start-timer"]').click()
    page.wait_for_timeout(400)
    check(page.evaluate("location.hash") == "#/sprint" and page.locator("#view-sprint").is_visible(), "focus start opens sprint page")
    check("is-running" in page.locator("#timerMount .timer-card").get_attribute("class"), "focus start timer running")
    check("Focus timer started:" in text(page.locator("#toastText")), text(page.locator("#toastText")))
    check(page.locator("#timerSubject").input_value() == focus_subject, "focus timer subject")
    check(page.evaluate("document.activeElement && document.activeElement.getAttribute('data-action') === 'timer-toggle'"), "focus start moves focus to timer control")
    # blocking second start while running: from Overview again, it jumps back to the timer
    go(page, "overview")
    page.locator('#focusMount [data-action="start-timer"]').click()
    page.wait_for_timeout(250)
    check("already in progress" in text(page.locator("#toastText")), text(page.locator("#toastText")))
    check(page.evaluate("location.hash") == "#/sprint" and page.locator("#view-sprint").is_visible(), "blocked start returns to sprint page")
    page.locator('#timerMount [data-action="timer-reset"]').click()
    check(text(page.locator("#timerMount .timer-status")) == "Ready", "timer reset after focus start")
    print("   PASS")

    # ---------------------------------------------------------------- exam
    print("9. Exam countdown add/edit/remove and validation")
    go(page, "sprint")
    page.locator('#rhythmMount [data-action="edit-exam"]').first.click()
    page.locator("#examDialog[open]").wait_for()
    check(page.locator("#examName").input_value() == "Mid-term exams", "exam prefilled name")
    check(page.locator("#removeExamBtn").is_visible(), "remove exam visible")
    # invalid past date
    page.locator("#examName").fill("")
    page.locator("#examDate").fill((TODAY - timedelta(days=2)).isoformat())
    page.locator("#examForm button[type=submit]").click()
    page.wait_for_timeout(100)
    check(text(page.locator("#err-name")) == "Give the exam a name.", text(page.locator("#err-name")))
    check(text(page.locator("#err-exam-date")) == "Exam date can’t be in the past.", text(page.locator("#err-exam-date")))
    new_exam_date = TODAY + timedelta(days=20)
    page.locator("#examName").fill("Physics finals")
    page.locator("#examDate").fill(new_exam_date.isoformat())
    page.locator("#examForm button[type=submit]").click()
    wait_dialog_closed(page, "examDialog")
    rhythm_text = text(page.locator("#rhythmMount"))
    check("Physics finals" in rhythm_text and "20" in text(page.locator("#rhythmMount .exam-days")), "exam updated")
    check(saved_state(page)["settings"]["exam"]["name"] == "Physics finals", "exam saved")
    # remove
    page.locator('#rhythmMount [data-action="edit-exam"]').first.click()
    page.locator("#examDialog[open]").wait_for()
    page.locator("#removeExamBtn").click()
    page.locator("#confirmDialog[open]").wait_for()
    check("Remove exam countdown?" == text(page.locator("#confirmTitle")), "remove exam confirm title")
    page.locator("#confirmOkBtn").click()
    page.wait_for_timeout(180)
    wait_dialog_closed(page, "examDialog")
    check("Add an exam countdown" in text(page.locator("#rhythmMount")), "exam empty state")
    check(saved_state(page)["settings"]["exam"] is None, "exam removed persisted")
    # add again via empty box
    page.locator('#rhythmMount .exam-empty').click()
    page.locator("#examDialog[open]").wait_for()
    check(page.locator("#removeExamBtn").is_hidden(), "remove hidden for new exam")
    page.locator("#examName").fill("Unit test")
    page.locator("#examDate").fill((TODAY + timedelta(days=5)).isoformat())
    page.locator("#examForm button[type=submit]").click()
    wait_dialog_closed(page, "examDialog")
    check("Unit test" in text(page.locator("#rhythmMount")) and "5" in text(page.locator("#rhythmMount .exam-days")), "exam added again")
    print("   PASS")

    # ---------------------------------------------------------------- XSS
    print("10. Escaping user content")
    open_add(page)
    xss = "<img src=x onerror=window.__xss=1>"
    fill_session(page, subject=xss, minutes=5, confidence=1)
    save_session(page)
    wait_dialog_closed(page, "sessionDialog")
    page.wait_for_timeout(250)
    go(page, "overview")
    check(page.evaluate("window.__xss === undefined"), "xss not executed")
    check(page.locator("#dashboard img, #historyContent img, #filterSubject img").count() == 0, "no injected images")
    check(page.locator("#dashboard .focus-subject").count() == 1 and text(page.locator("#dashboard .focus-subject")) == xss, "xss subject shown as text in focus")
    check(page.locator("#historyContent tbody tr").count() == 14, "xss session saved")
    print("   PASS")

    # ---------------------------------------------------------------- export
    print("11. Export backup")
    page.locator("#dataBtn").click()
    page.locator("#dataDialog[open]").wait_for()
    check("Saved in this browser only" in text(page.locator("#dataStatusText")), text(page.locator("#dataStatusText")))
    with page.expect_download() as dl_info:
        page.locator("#exportDataBtn").click()
    dl = dl_info.value
    check(dl.suggested_filename == f"studysprint-backup-{TODAY_KEY}.json", dl.suggested_filename)
    path = OUT / "export-test.json"
    dl.save_as(path)
    exported = json.loads(path.read_text(encoding="utf-8"))
    check(exported["app"] == "StudySprint" and exported["schemaVersion"] == 1, "export metadata")
    check(exported["data"]["version"] == 1 and len(exported["data"]["sessions"]) == 14, "export data count")
    check("Backup downloaded as" in text(page.locator("#dataStatusText")), "export status text")
    page.locator('#dataDialog [data-close-dialog]').first.click()
    wait_dialog_closed(page, "dataDialog")
    print("   PASS")

    # ---------------------------------------------------------------- load sample + clear + first log
    print("12. Load sample, clear everything, empty states, first log")
    page.locator("#dataBtn").click()
    page.locator("#dataDialog[open]").wait_for()
    page.locator("#loadSampleBtn").click()
    page.locator("#confirmDialog[open]").wait_for()
    page.locator("#confirmOkBtn").click()
    wait_dialog_closed(page, "dataDialog")
    page.wait_for_timeout(200)
    check(page.locator("#historyContent tbody tr").count() == 11, "sample restored 11 rows")
    check(text(page.locator("#dataPillLabel")) == "Sample data", "sample pill restored")
    check(alert_titles(page)[0] == "You haven’t studied Science for 3 days. Time to revise it!", "sample science alert")
    check(alert_titles(page)[1] == "You’re 7 hours short of this week’s target.", "sample goal alert")
    check("30%" in text(page.locator("#goalMount")), "sample goal 30")
    check("Mid-term exams" in text(page.locator("#rhythmMount")), "sample exam restored")
    check(page.locator("#filterSearch").input_value() == "", "filters reset on sample load")
    # clear everything
    page.locator("#dataBtn").click()
    page.locator("#dataDialog[open]").wait_for()
    check("Sample data is loaded" in text(page.locator("#dataStatusText")), "sample data status")
    page.locator("#clearDataBtn").click()
    page.locator("#confirmDialog[open]").wait_for()
    page.locator("#confirmOkBtn").click()
    wait_dialog_closed(page, "dataDialog")
    page.wait_for_timeout(200)
    check(text(page.locator("#dataPillLabel")) == "Saved locally", "empty pill saved")
    check(text(page.locator("#historyCount")) == "0 sessions", "empty count")
    titles = alert_titles(page)
    check(titles[0] == "You haven’t studied Science for 3 days. Time to revise it!", "empty science alert")
    check("No Science session logged yet — one session clears this." in text(page.locator("#alertsMount")), "empty science supporting")
    check(titles[1] == "You’re 10 hours short of this week’s target.", titles[1])
    check(titles[2] == "No confidence signals yet.", titles[2])
    check("0%" in text(page.locator("#goalMount")) and "0m" in text(page.locator("#goalMount")), "empty goal")
    check("Your first focus starts with one log." == text(page.locator("#focusMount h2")), "empty focus title")
    check("No study time in the last 7 days yet." in text(page.locator("#chartMount")), "empty chart")
    check("Nothing to review yet." in text(page.locator("#radarMount")), "empty radar")
    check("No study sessions yet." in text(page.locator("#historyContent")), "empty history")
    check("Add an exam countdown" in text(page.locator("#rhythmMount")), "empty exam")
    check("No streak yet" in text(page.locator("#rhythmMount")), "empty streak")
    check(text(page.locator("#timerMount .timer-status")) == "Ready", "timer ready after clear")
    check(not errors, f"console errors: {errors}")
    # first log from empty history CTA (Study log page)
    go(page, "log")
    page.locator("#historyContent [data-action='add']").click()
    page.locator("#sessionDialog[open]").wait_for()
    fill_session(page, subject="Maths", minutes=60, confidence=4)
    save_session(page)
    wait_dialog_closed(page, "sessionDialog")
    check(page.locator("#historyContent tbody tr").count() == 1, "first log saved")
    check("1h 00m" in text(page.locator("#goalMount")) and "10%" in text(page.locator("#goalMount")), "first log goal 10%")
    titles = alert_titles(page)
    check(titles[1] == "You’re 9 hours short of this week’s target.", titles[1])
    check(titles[2] == "Confidence is strong — Maths is your lowest at 4.0/5.", titles[2])
    check("Give Maths 80 minutes today." == text(page.locator("#focusMount h2")), text(page.locator("#focusMount h2")))
    chart_text = text(page.locator("#chartMount"))
    check("Maths" in chart_text and "1 hr" in chart_text and "100%" in chart_text and "1 subject" in chart_text, chart_text)
    radar_text = text(page.locator("#radarMount"))
    check("Science" in radar_text and "Not logged yet" in radar_text, radar_text)
    check(page.locator("#radarMount .radar-item").count() == 1, "radar flags Science only")
    print("   PASS")

    # ---------------------------------------------------------------- fullscreen
    print("13. Fullscreen toggle")
    fullscreen_btn = page.locator("#fullscreenBtn")
    check(fullscreen_btn.is_visible(), "fullscreen button visible")
    check(fullscreen_btn.get_attribute("aria-label") == "Enter fullscreen", "fullscreen initial label")
    check(fullscreen_btn.get_attribute("aria-pressed") == "false", "fullscreen initial pressed")
    add_box = page.locator("#headerAddBtn").bounding_box()
    fs_box = fullscreen_btn.bounding_box()
    check(page.locator("#headerAddBtn + #fullscreenBtn").count() == 1, "fullscreen follows Log session")
    check(add_box is not None and fs_box is not None, "header buttons measured")
    check(fs_box["x"] >= add_box["x"] + add_box["width"], "fullscreen button sits right of Log session")
    check(abs((fs_box["y"] + fs_box["height"] / 2) - (add_box["y"] + add_box["height"] / 2)) <= 2, "fullscreen button aligned with Log session")
    fullscreen_btn.click()
    page.wait_for_function("() => document.fullscreenElement === document.documentElement")
    check(fullscreen_btn.get_attribute("aria-label") == "Exit fullscreen", "fullscreen exit label")
    check(fullscreen_btn.get_attribute("aria-pressed") == "true", "fullscreen pressed true")
    check(page.locator("#fullscreenBtn .fullscreen-icon-exit").is_visible(), "fullscreen exit icon")
    check(not page.locator("#fullscreenBtn .fullscreen-icon-enter").is_visible(), "fullscreen enter icon hidden")
    fullscreen_btn.click()
    page.wait_for_function("() => !document.fullscreenElement")
    check(fullscreen_btn.get_attribute("aria-label") == "Enter fullscreen", "fullscreen restored label")
    check(fullscreen_btn.get_attribute("aria-pressed") == "false", "fullscreen restored pressed")
    print("   PASS")

    check(not errors, f"console errors: {errors}")
    print("ALL CORE E2E PASSED")

    # ---------------------------------------------------------------- pages / routing
    print("14. Page routing: tabs, URLs, deep links, back/forward, skip link, timer continuity")
    rctx = browser.new_context(viewport={"width": 1440, "height": 1000})
    r = rctx.new_page()
    r_errors = []
    r.on("console", lambda m: r_errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)
    r.on("pageerror", lambda e: r_errors.append(f"pageerror: {e}"))
    r.goto(URL, wait_until="networkidle")
    r.evaluate("document.fonts.ready")
    r.wait_for_timeout(350)
    check(r.evaluate("location.hash") == "#/overview", "default route canonical hash")
    check(r.locator("#view-overview").is_visible() and not r.locator("#view-sprint").is_visible() and not r.locator("#view-log").is_visible(), "default overview only")
    check(r.locator('.view-tab[data-route="overview"]').get_attribute("aria-current") == "page", "overview tab current")
    check(r.title() == "StudySprint — Smart Study Planner", "overview title")

    # tab click switches page, URL, title, current state, announcer
    r.locator('.view-tab[data-route="sprint"]').click()
    r.wait_for_timeout(150)
    check(r.evaluate("location.hash") == "#/sprint", "sprint hash")
    check(r.locator("#view-sprint").is_visible() and not r.locator("#view-overview").is_visible(), "sprint page shown")
    check(r.locator('.view-tab[data-route="sprint"]').get_attribute("aria-current") == "page", "sprint tab current")
    check(r.locator('.view-tab[data-route="overview"]').get_attribute("aria-current") is None, "previous tab cleared")
    check(r.title() == "Sprint — StudySprint", "sprint title")
    check(text(r.locator("#routeAnnouncer")) == "Sprint page", "route announcer")

    # timer keeps running while moving between pages, with a nav indicator
    r.locator('#timerMount [data-action="timer-toggle"]').click()
    r.wait_for_timeout(350)
    check("is-running" in r.locator("#timerMount .timer-card").get_attribute("class"), "timer running on sprint")
    check(not r.locator("#sprintNavDot").evaluate("el => el.hidden"), "timer dot visible while running")
    disp1 = text(r.locator("#timerDisplay"))
    r.locator('.view-tab[data-route="overview"]').click()
    r.wait_for_timeout(1200)
    check(r.evaluate("location.hash") == "#/overview" and r.locator("#view-overview").is_visible(), "switched back to overview")
    check(r.evaluate("window.scrollY") == 0, "scroll reset on page change")
    check(not r.locator("#sprintNavDot").evaluate("el => el.hidden"), "timer dot persists on overview")
    check("focus timer running" in text(r.locator("#sprintNavStatus")), "nav timer status")
    r.locator('.view-tab[data-route="sprint"]').click()
    r.wait_for_timeout(250)
    check("is-running" in r.locator("#timerMount .timer-card").get_attribute("class"), "timer still running after page change")
    check(text(r.locator("#timerDisplay")) != disp1, "timer kept ticking across page change")
    r.locator('#timerMount [data-action="timer-reset"]').click()
    check(r.locator("#sprintNavDot").evaluate("el => el.hidden"), "timer dot hidden after reset")

    # starting the timer from Today's Focus on Overview opens Sprint and moves focus
    r.locator('.view-tab[data-route="overview"]').click()
    r.wait_for_timeout(150)
    r.locator('#focusMount [data-action="start-timer"]').click()
    r.wait_for_timeout(450)
    check(r.evaluate("location.hash") == "#/sprint" and r.locator("#view-sprint").is_visible(), "focus start navigates to sprint")
    check("is-running" in r.locator("#timerMount .timer-card").get_attribute("class"), "timer started from focus")
    check(r.evaluate("document.activeElement && document.activeElement.getAttribute('data-action') === 'timer-toggle'"), "focus moves to timer control")
    r.locator('#timerMount [data-action="timer-reset"]').click()

    # log page + browser back/forward
    r.locator('.view-tab[data-route="log"]').click()
    r.wait_for_timeout(200)
    check(r.evaluate("location.hash") == "#/log" and r.locator("#view-log").is_visible(), "log page shown")
    check(r.locator("#historyContent tbody tr").count() == 11, "log rows on log page")
    check(r.title() == "Study log — StudySprint", "log title")
    check(text(r.locator("#routeAnnouncer")) == "Study log page", "log announcer")
    r.go_back()
    r.wait_for_timeout(200)
    check(r.evaluate("location.hash") == "#/sprint" and r.locator("#view-sprint").is_visible(), "back returns to sprint")
    r.go_back()
    r.wait_for_timeout(200)
    check(r.evaluate("location.hash") == "#/overview" and r.locator("#view-overview").is_visible(), "back returns to overview")
    r.go_forward()
    r.wait_for_timeout(200)
    check(r.evaluate("location.hash") == "#/sprint" and r.locator("#view-sprint").is_visible(), "forward returns to sprint")
    r.go_forward()
    r.wait_for_timeout(200)
    check(r.evaluate("location.hash") == "#/log" and r.locator("#view-log").is_visible(), "forward returns to log")

    # skip link keeps the current page and moves focus to main
    r.locator(".skip-link").focus()
    r.locator(".skip-link").click()
    r.wait_for_timeout(150)
    check(r.evaluate("location.hash") == "#/log" and r.locator("#view-log").is_visible(), "skip link keeps route")
    check(r.evaluate("document.activeElement && document.activeElement.id === 'mainContent'"), "skip link focuses main")

    # brand returns to Overview from another page and scrolls to top
    r.evaluate("window.scrollTo(0, 500)")
    r.locator(".brand").click()
    r.wait_for_timeout(200)
    check(r.evaluate("location.hash") == "#/overview" and r.locator("#view-overview").is_visible(), "brand returns to overview")
    check(r.evaluate("window.scrollY") == 0, "brand scrolls to top")

    # deep-link reload keeps the requested page
    r.goto(URL + "#/log", wait_until="networkidle")
    r.reload(wait_until="networkidle")
    r.wait_for_timeout(300)
    check(r.evaluate("location.hash") == "#/log" and r.locator("#view-log").is_visible(), "deep link reload shows log")
    check(not r.locator("#view-overview").is_visible() and not r.locator("#view-sprint").is_visible(), "deep link hides other pages")
    check(r.locator('.view-tab[data-route="log"]').get_attribute("aria-current") == "page", "deep link tab current")
    check(r.title() == "Study log — StudySprint", "deep link title")

    # unknown hash falls back to Overview and is canonicalised
    r.goto(URL + "#/unknown", wait_until="networkidle")
    r.wait_for_timeout(250)
    check(r.locator("#view-overview").is_visible(), "unknown hash falls back to overview")
    check(r.evaluate("location.hash") == "#/overview", "unknown hash canonicalised")
    check(not r_errors, f"routing console errors: {r_errors}")
    rctx.close()

    # mobile: tabs fit at 320px and deep links work
    mctx = browser.new_context(viewport={"width": 320, "height": 690})
    m = mctx.new_page()
    m.goto(URL + "#/sprint", wait_until="networkidle")
    m.wait_for_timeout(300)
    check(m.locator("#view-sprint").is_visible() and not m.locator("#view-overview").is_visible(), "mobile deep link shows sprint")
    check(m.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), "mobile 320 no overflow with page tabs")
    tabs = m.locator(".view-tab").evaluate_all(
        "els => els.map(el => { const r = el.getBoundingClientRect(); return { w: r.width, h: r.height, clipped: el.scrollWidth > el.clientWidth, right: r.right }; })"
    )
    check(all(not t["clipped"] and t["h"] >= 44 and t["w"] >= 88 and t["right"] <= 320 for t in tabs), f"mobile tabs fit: {tabs}")
    m.locator('.view-tab[data-route="log"]').click()
    m.wait_for_timeout(200)
    check(m.evaluate("location.hash") == "#/log" and m.locator("#view-log").is_visible(), "mobile tab switches to log")
    check(m.locator("#historyContent tbody tr").count() == 11, "mobile log rows")
    mctx.close()
    print("   PASS")

    # ---------------------------------------------------------------- storage blocked contexts
    print("15. Storage-blocked fallback (incognito-like failures)")
    blocked_ctx = browser.new_context(viewport={"width": 390, "height": 844})
    blocked_ctx.add_init_script("""
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        get() { throw new DOMException('Storage disabled', 'SecurityError'); }
      });
    """)
    b = blocked_ctx.new_page()
    b_errors = []
    b.on("pageerror", lambda e: b_errors.append(str(e)))
    b.goto(URL, wait_until="networkidle")
    b.wait_for_timeout(400)
    check(b.locator("#storageNotice").is_visible(), "blocked notice visible")
    check("Browser storage is blocked" in text(b.locator("#storageNotice")), text(b.locator("#storageNotice")))
    check(text(b.locator("#dataPillLabel")) == "Not saved", text(b.locator("#dataPillLabel")))
    check(b.locator("#historyContent tbody tr").count() == 11, "blocked still sample")
    b.locator("#headerAddBtn").click() if b.locator("#headerAddBtn").is_visible() else b.locator(".fab").click()
    b.locator("#sessionDialog[open]").wait_for()
    fill_session(b, subject="Maths", minutes=15, confidence=3)
    b.locator("#sessionSubmitBtn").click()
    wait_dialog_closed(b, "sessionDialog")
    check(b.locator("#historyContent tbody tr").count() == 12, "blocked in-memory add works")
    check("this tab only" in text(b.locator("#toastText")), text(b.locator("#toastText")))
    check("Browser storage is blocked" in text(b.locator("#storageNotice")), "blocked notice persists")
    check(not b_errors, f"blocked page errors: {b_errors}")
    b.reload(wait_until="networkidle")
    check(b.locator("#historyContent tbody tr").count() == 11, "blocked reload loses in-memory add")
    # setItem throws (private-mode style)
    quota_ctx = browser.new_context(viewport={"width": 1100, "height": 900})
    quota_ctx.add_init_script("""
      Storage.prototype.setItem = function () { throw new DOMException('QuotaExceededError'); };
    """)
    q = quota_ctx.new_page()
    q.goto(URL, wait_until="networkidle")
    q.wait_for_timeout(300)
    check(q.locator("#storageNotice").is_visible(), "quota notice visible")
    check("Browser storage is blocked" in text(q.locator("#storageNotice")), text(q.locator("#storageNotice")))
    check(text(q.locator("#dataPillLabel")) == "Not saved", "quota pill not saved")
    check(q.locator("#historyContent tbody tr").count() == 11, "quota sample shown")
    # corrupt stored data recovery
    cctx = browser.new_context(viewport={"width": 1100, "height": 900})
    c = cctx.new_page()
    c.goto(URL, wait_until="domcontentloaded")
    c.evaluate("localStorage.setItem('studysprint.v1', '{broken json');")
    c.reload(wait_until="networkidle")
    c.wait_for_timeout(300)
    check(c.locator("#storageNotice").is_visible(), "corrupt notice visible")
    check("Saved data couldn’t be read" in text(c.locator("#storageNotice")), text(c.locator("#storageNotice")))
    check(c.locator("#historyContent tbody tr").count() == 11, "corrupt recovered sample")
    check(text(c.locator("#dataPillLabel")) == "Sample data", "corrupt pill sample")
    print("   PASS")
    print(f"ALL E2E PASSED INCLUDING STORAGE FALLBACKS (against {URL})")
    print(f"Artifacts: {OUT}")
    browser.close()
