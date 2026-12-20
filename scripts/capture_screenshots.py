"""
Captures the StudySprint README screenshots with Playwright + Chrome.

Usage:
    python -m http.server 4173 --bind 127.0.0.1
    python scripts/capture_screenshots.py

Optional environment overrides:
    STUDYSPRINT_URL   Base URL of a running copy (default http://127.0.0.1:4173/)
    STUDYSPRINT_CHANNEL  Playwright browser channel (default chrome; use msedge if needed)
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "screenshots"
URL = os.environ.get("STUDYSPRINT_URL", "http://127.0.0.1:4173/") + "/"
CHANNEL = os.environ.get("STUDYSPRINT_CHANNEL", "chrome")


def settle(page, ms=350):
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(ms)


def wait_toast_gone(page):
    page.wait_for_function("() => document.getElementById('toast').hidden", timeout=10000)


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
    page.wait_for_timeout(200)


def choose_confidence(page, n):
    page.locator("#sessionForm .confidence-option").nth(n - 1).click()


def log_science(page, minutes="30", confidence=4):
    """Click the first smart alert's Log Science action and save a session for today."""
    page.locator("#alertsMount .alert-action").first.click()
    page.locator("#sessionDialog[open]").wait_for()
    page.locator("#sessionMinutes").fill(minutes)
    choose_confidence(page, confidence)
    page.locator("#sessionSubmitBtn").click()
    page.wait_for_function("() => !document.getElementById('sessionDialog').open")
    page.wait_for_timeout(450)


def capture_desktop(browser):
    ctx = browser.new_context(viewport={"width": 1440, "height": 1000}, device_scale_factor=1)
    page = ctx.new_page()
    page.goto(URL, wait_until="networkidle")
    settle(page)

    page.screenshot(path=str(OUT / "desktop-dashboard-top.png"))
    page.screenshot(path=str(OUT / "desktop-dashboard-full.png"), full_page=True)

    # Clear the Science alert with a real log, then show the refreshed dashboard.
    log_science(page, "30", 4)
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(250)
    page.screenshot(path=str(OUT / "desktop-dashboard-science-logged.png"))

    # The Study log page: unfiltered capture, then Last 7 days + search "sci".
    wait_toast_gone(page)
    go(page, "log")
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(150)
    page.screenshot(path=str(OUT / "desktop-study-log.png"), full_page=True)
    page.locator("#last7Btn").click()
    page.locator("#filterSearch").fill("sci")
    page.wait_for_timeout(300)
    # Keep the sticky header from covering the top of the card in an element screenshot.
    freeze = page.add_style_tag(content=".site-header { position: static !important; }")
    page.locator("#historyCard").screenshot(path=str(OUT / "desktop-history-filters.png"))
    freeze.evaluate("el => el.remove()")
    page.locator("#clearFiltersBtn").click()

    # Sprint page: focus timer in its completed state.
    go(page, "sprint")
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(150)
    page.screenshot(path=str(OUT / "desktop-sprint.png"), full_page=True)
    page.evaluate("window.__realDateNow = Date.now.bind(Date);")
    page.locator('#timerMount [data-action="timer-toggle"]').click()
    page.evaluate("window.__jump = 27 * 60 * 1000; Date.now = () => window.__realDateNow() + window.__jump;")
    page.wait_for_selector("#timerMount .timer-card.is-finished", timeout=4000)
    page.evaluate("Date.now = window.__realDateNow;")
    page.locator('#timerMount .score-btn[data-score="4"]').click()
    wait_toast_gone(page)
    # The sticky header would cover the top of the card in an element screenshot.
    unhide = page.add_style_tag(content=".site-header { position: static !important; }")
    page.locator("#timerMount .timer-card").screenshot(path=str(OUT / "desktop-timer-complete.png"))
    unhide.evaluate("el => el.remove()")
    page.locator('#timerMount [data-action="timer-reset"]').click()

    # Privacy / data dialog.
    go(page, "overview")
    page.evaluate("window.scrollTo(0, 0)")
    page.locator("#dataBtn").click()
    page.locator("#dataDialog[open]").wait_for()
    page.wait_for_timeout(350)
    page.screenshot(path=str(OUT / "desktop-data-dialog.png"))
    page.locator("#dataDialog [data-close-dialog]").first.click()
    page.wait_for_timeout(200)
    ctx.close()


def capture_mobile(browser):
    ctx = browser.new_context(
        viewport={"width": 390, "height": 844},
        device_scale_factor=2,
        is_mobile=True,
        has_touch=True,
    )
    page = ctx.new_page()
    page.goto(URL, wait_until="networkidle")
    settle(page)

    page.screenshot(path=str(OUT / "mobile-dashboard.png"))

    page.locator("#focusMount").scroll_into_view_if_needed()
    page.wait_for_timeout(250)
    page.screenshot(path=str(OUT / "mobile-focus-chart.png"))

    # Bottom-sheet log form with a valid entry ready to save.
    page.locator(".fab").click()
    page.locator("#sessionDialog[open]").wait_for()
    page.wait_for_timeout(350)
    page.locator("#sessionMinutes").fill("30")
    page.locator("#sessionSubject").fill("Science")
    choose_confidence(page, 4)
    page.wait_for_timeout(200)
    page.screenshot(path=str(OUT / "mobile-add-session.png"))
    page.locator("#sessionSubmitBtn").click()
    page.wait_for_function("() => !document.getElementById('sessionDialog').open")
    wait_toast_gone(page)

    page.locator("#alertsMount").evaluate("el => el.scrollIntoView({ block: 'center' })")
    page.wait_for_timeout(300)
    page.screenshot(path=str(OUT / "mobile-dashboard-science-logged.png"))

    go(page, "sprint")
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(200)
    page.screenshot(path=str(OUT / "mobile-sprint.png"))

    go(page, "log")
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(200)
    page.screenshot(path=str(OUT / "mobile-study-log.png"))

    go(page, "overview")
    page.evaluate("window.scrollTo(0, 0)")
    page.locator("#dataBtn").click()
    page.locator("#dataDialog[open]").wait_for()
    page.wait_for_timeout(350)
    page.screenshot(path=str(OUT / "mobile-data-dialog.png"))
    page.locator("#dataDialog [data-close-dialog]").first.click()
    ctx.close()

    # Small-phone check at 320px wide.
    small = browser.new_context(
        viewport={"width": 320, "height": 690},
        device_scale_factor=2,
        is_mobile=True,
        has_touch=True,
    )
    sp = small.new_page()
    sp.goto(URL, wait_until="networkidle")
    settle(sp)
    sp.screenshot(path=str(OUT / "mobile-320-dashboard.png"))
    small.close()


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(channel=CHANNEL, headless=True)
        capture_desktop(browser)
        capture_mobile(browser)
        browser.close()
    files = sorted(f.name for f in OUT.glob("*.png"))
    print("Saved screenshots:")
    for name in files:
        print(" -", name)


if __name__ == "__main__":
    main()
