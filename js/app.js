/*
 * StudySprint — UI controller
 * Plain DOM + StudyLogic (pure logic) + StudyStore (localStorage).
 * No frameworks, no network calls, no accounts.
 */
(function () {
  'use strict';

  var L = window.StudyLogic;
  var S = window.StudyStore;

  /* ------------------------------------------------------------------ */
  /* Constants & small helpers                                           */
  /* ------------------------------------------------------------------ */

  var SUBJECT_COLORS = {
    'science': '#1f9a82',
    'maths': '#ef6a52',
    'mathematics': '#ef6a52',
    'english': '#d99a1c',
    'computer science': '#3f7fbf',
    'physics': '#8e62c4',
    'chemistry': '#5c8c3e',
    'biology': '#2f8b9a',
    'history': '#c8643c',
    'geography': '#c2557f',
    'economics': '#7a6f3a',
    'hindi': '#b06a2c',
    'social science': '#5a7d8c'
  };
  var PALETTE = ['#1f9a82', '#ef6a52', '#d99a1c', '#3f7fbf', '#8e62c4', '#5c8c3e', '#c8643c', '#2f8b9a', '#c2557f', '#7a6f3a'];
  var BLOCKED_STORAGE_MESSAGE = 'Browser storage is blocked, so changes will disappear when you close this tab. Turn off private browsing or allow site data to save your sessions.';
  var SAVE_FAILED_MESSAGE = 'Browser storage is unavailable right now, so this change only lasts until you close this tab. Allow site data to keep your sessions.';
  var QUICK_SUBJECTS = ['Maths', 'Science', 'English', 'Computer Science', 'Physics', 'Chemistry', 'Biology', 'History'];
  var ICON_PATHS = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    check: '<path d="M5 12.5l4.3 4.3L19 7"/>',
    alert: '<path d="M12 4l9.2 16H2.8L12 4z"/><path d="M12 10v4"/><circle cx="12" cy="17" r="0.8" fill="currentColor" stroke="none"/>',
    heart: '<path d="M12 20s-7-4.35-7-9.5A4.1 4.1 0 0 1 12 8.2 4.1 4.1 0 0 1 19 10.5C19 15.65 12 20 12 20z"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    edit: '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3z"/><path d="M13.5 6.5l4 4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
    calendarPlus: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17M12 13v5M9.5 15.5h5"/>',
    chevronRight: '<path d="M9 6l6 6-6 6"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5"/><circle cx="12" cy="8" r="0.8" fill="currentColor" stroke="none"/>',
    play: '<path d="M8 5.5l10 6.5-10 6.5z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8.5 6v12M15.5 6v12" stroke-width="3"/>',
    reset: '<path d="M4 4v5h5"/><path d="M4.6 9a8 8 0 1 1 .9 7.4"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    timer: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>'
  };

  function byId(id) {
    return document.getElementById(id);
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function icon(name, size) {
    var s = size || 16;
    return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON_PATHS[name] || '') + '</svg>';
  }

  function colorForSubject(subject) {
    var key = L.subjectKey(subject);
    if (SUBJECT_COLORS[key]) return SUBJECT_COLORS[key];
    var hash = 0;
    for (var i = 0; i < key.length; i += 1) {
      hash = ((hash << 5) - hash + key.charCodeAt(i)) | 0;
    }
    return PALETTE[Math.abs(hash) % PALETTE.length];
  }

  function plural(count, singular, pluralWord) {
    return count === 1 ? singular : (pluralWord || singular + 's');
  }

  function currentToday() {
    return L.getTodayKey(new Date());
  }

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function isFullscreen() {
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function updateFullscreenButton() {
    var button = byId('fullscreenBtn');
    if (!button) return;
    var active = isFullscreen();
    button.classList.toggle('is-fullscreen', active);
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
    var label = active ? 'Exit fullscreen' : 'Enter fullscreen';
    button.setAttribute('aria-label', label);
    button.title = label;
  }

  function toggleFullscreen() {
    var root = document.documentElement;
    var active = isFullscreen();
    var exit = document.exitFullscreen || document.webkitExitFullscreen || document.webkitCancelFullScreen;
    var enter = root.requestFullscreen || root.webkitRequestFullscreen || root.webkitRequestFullScreen;
    var action = active ? exit : enter;
    if (!action) {
      showToast('Fullscreen is not available in this browser.');
      return;
    }
    var result;
    try {
      result = action.call(active ? document : root);
    } catch (error) {
      showToast('Fullscreen could not start in this browser.');
      updateFullscreenButton();
      return;
    }
    if (result && typeof result.then === 'function') {
      result.then(updateFullscreenButton, function () {
        showToast('Fullscreen was blocked by your browser.');
        updateFullscreenButton();
      });
    } else {
      updateFullscreenButton();
    }
  }

  /* ------------------------------------------------------------------ */
  /* Client-side pages (hash routes, no reloads)                          */
  /* ------------------------------------------------------------------ */

  var ROUTES = {
    overview: { label: 'Overview', title: 'StudySprint — Smart Study Planner' },
    sprint: { label: 'Sprint', title: 'Sprint — StudySprint' },
    log: { label: 'Study log', title: 'Study log — StudySprint' }
  };
  var currentRoute = null;

  function routeFromHash(hash) {
    var raw = String(hash == null ? window.location.hash : hash)
      .replace(/^#\/?/, '')
      .replace(/\/+$/, '')
      .toLowerCase();
    if (!raw || raw === 'overview' || raw === 'dashboard' || raw === 'home' || raw === 'top') return 'overview';
    if (raw === 'sprint' || raw === 'focus' || raw === 'timer') return 'sprint';
    if (raw === 'log' || raw === 'history' || raw === 'historycard' || raw === 'study-log') return 'log';
    return 'overview';
  }

  function scrollPageTop() {
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    } catch (error) {
      window.scrollTo(0, 0);
    }
  }

  function applyRoute(route, options) {
    var opts = options || {};
    var next = ROUTES[route] ? route : 'overview';
    var changed = next !== currentRoute;
    currentRoute = next;

    Array.prototype.forEach.call(document.querySelectorAll('[data-view]'), function (view) {
      view.hidden = view.getAttribute('data-view') !== next;
    });
    Array.prototype.forEach.call(document.querySelectorAll('.view-tab[data-route]'), function (tab) {
      if (tab.getAttribute('data-route') === next) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    });
    document.title = ROUTES[next].title;

    if (changed && !opts.initial) {
      var announcer = byId('routeAnnouncer');
      if (announcer) announcer.textContent = ROUTES[next].label + ' page';
      if (opts.scroll !== false) scrollPageTop();
    }
    return changed;
  }

  function navigateTo(route, options) {
    var opts = options || {};
    var next = ROUTES[route] ? route : 'overview';
    if (next === currentRoute) {
      if (opts.scroll !== false) scrollPageTop();
      return false;
    }
    var hash = '#/' + next;
    if (opts.updateHash !== false) {
      try {
        window.history.pushState(null, '', hash);
      } catch (error) {
        window.location.hash = hash;
      }
    }
    applyRoute(next, { scroll: opts.scroll });
    return true;
  }

  function handleLocationRoute() {
    var next = routeFromHash();
    var canonical = '#/' + next;
    if (window.location.hash !== canonical) {
      try {
        window.history.replaceState(null, '', canonical);
      } catch (error) {
        /* Keep the route usable even if the URL cannot be rewritten. */
      }
    }
    if (next === currentRoute) return;
    applyRoute(next, { scroll: true });
  }

  function bindRouteLinks() {
    Array.prototype.forEach.call(document.querySelectorAll('a[data-route]'), function (link) {
      link.addEventListener('click', function (event) {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        var route = link.getAttribute('data-route');
        if (!ROUTES[route]) return;
        event.preventDefault();
        navigateTo(route, { scroll: true });
      });
    });

    var skip = document.querySelector('.skip-link');
    if (skip) {
      skip.addEventListener('click', function (event) {
        var main = byId('mainContent');
        if (!main) return;
        event.preventDefault();
        main.focus({ preventScroll: true });
        if (typeof main.scrollIntoView === 'function') {
          main.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
        }
      });
    }
  }

  function initRouting() {
    bindRouteLinks();
    window.addEventListener('hashchange', handleLocationRoute);
    window.addEventListener('popstate', handleLocationRoute);

    var initial = routeFromHash();
    applyRoute(initial, { initial: true, scroll: false });
    var canonical = '#/' + initial;
    if (window.location.hash !== canonical) {
      try {
        window.history.replaceState(null, '', canonical);
      } catch (error) {
        /* Hash routing still works even if replaceState is unavailable. */
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* App state                                                           */
  /* ------------------------------------------------------------------ */

  var state = null;
  var storage = null;
  var storageOk = true;
  var storageNoticeText = '';
  var todayKey = currentToday();
  var filters = { query: '', subject: 'all', from: '', to: '' };
  var editingSessionId = null;
  var confirmResolver = null;
  var toastTimeout = null;
  var toastActionHandler = null;
  var audioCtx = null;

  var timer = {
    presets: [25, 45, 60],
    selectedMinutes: 25,
    subject: 'Science',
    status: 'idle', // idle | running | paused | finished
    remainingMs: 25 * 60000,
    endAt: null,
    confidence: 3
  };

  /* ------------------------------------------------------------------ */
  /* Dashboard rendering                                                 */
  /* ------------------------------------------------------------------ */

  function renderAll() {
    todayKey = currentToday();
    renderDashboard();
    renderHistory();
    updateDataPill();
  }

  function updateDataPill() {
    var pill = byId('dataBtn');
    var label = byId('dataPillLabel');
    if (!pill || !label) return;
    if (!storageOk) label.textContent = 'Not saved';
    else if (state.meta.isDemo) label.textContent = 'Sample data';
    else label.textContent = 'Saved locally';
    pill.classList.toggle('is-demo', storageOk && state.meta.isDemo);
    pill.classList.toggle('is-unsaved', !storageOk);
    pill.title = !storageOk
      ? 'Storage is unavailable in this browser — changes last only for this tab'
      : state.meta.isDemo
        ? 'Fictional sample data is loaded — open to load or clear data'
        : 'Saved in this browser only — open to export or manage data';
  }

  function showStorageNotice(text) {
    var el = byId('storageNotice');
    if (!el) return;
    if (!text) {
      el.hidden = true;
      el.innerHTML = '';
      return;
    }
    el.innerHTML = icon('alert', 17) + '<span>' + escapeHtml(text) + '</span>';
    el.hidden = false;
  }

  function persist() {
    if (!storage) {
      storageOk = false;
      storageNoticeText = BLOCKED_STORAGE_MESSAGE;
      showStorageNotice(storageNoticeText);
      updateDataPill();
      return false;
    }
    var result = S.saveState(storage, state);
    if (!result.ok) {
      storageOk = false;
      storageNoticeText = SAVE_FAILED_MESSAGE;
      showStorageNotice(storageNoticeText);
      updateDataPill();
      return false;
    }
    storageOk = true;
    if (storageNoticeText === SAVE_FAILED_MESSAGE || storageNoticeText === BLOCKED_STORAGE_MESSAGE) {
      storageNoticeText = '';
      showStorageNotice('');
    }
    updateDataPill();
    return true;
  }

  function markAsUserData() {
    state.meta.isDemo = false;
  }

  function renderDashboard() {
    var week = L.getWeekStats(state.sessions, todayKey, state.settings.weeklyGoalHours);
    var alertData = L.getSmartAlerts(state.sessions, todayKey, state.settings.weeklyGoalHours);
    var focus = L.getTodayFocus(state.sessions, todayKey, state.settings.weeklyGoalHours);
    byId('heroDate').textContent = L.formatLongDate(todayKey);
    byId('goalMount').innerHTML = goalCard(week);
    byId('alertsMount').innerHTML = alertsCard(alertData);
    byId('focusMount').innerHTML = focusCard(focus);
    byId('chartMount').innerHTML = chartCard(week);
    byId('rhythmMount').innerHTML = rhythmCard();
    byId('radarMount').innerHTML = radarCard();
    updateSubjectDatalist();
    renderTimer();
  }

  function goalCard(week) {
    var goalHours = state.settings.weeklyGoalHours;
    var extra = Math.max(0, week.totalMinutes - week.goalMinutes);
    var statusLine;
    if (week.goalMet) {
      statusLine = extra > 0
        ? 'Target met — ' + escapeHtml(L.formatDuration(extra)) + ' above your ' + escapeHtml(week.goalLabel) + ' goal.'
        : 'Target met — right on your ' + escapeHtml(week.goalLabel) + ' goal.';
    } else {
      statusLine = escapeHtml(L.formatDuration(week.remainingMinutes)) + ' left to hit your ' + escapeHtml(week.goalLabel) + ' target.';
    }
    var windowLine = 'Rolling 7 days · ' + escapeHtml(L.formatShortDate(week.window.start)) + ' – ' + escapeHtml(L.formatShortDate(week.window.end));
    return '' +
      '<article class="card goal-card' + (week.goalMet ? ' is-complete' : '') + '" aria-labelledby="goalTitle">' +
        '<div class="card-head">' +
          '<div>' +
            '<p class="eyebrow">Weekly goal</p>' +
            '<h2 id="goalTitle">Your 7-day target</h2>' +
          '</div>' +
          '<button type="button" class="btn btn-soft btn-small" data-action="edit-goal">' + icon('target', 14) + ' Edit goal</button>' +
        '</div>' +
        '<div class="goal-body">' +
          '<div class="goal-summary">' +
            '<div class="goal-big">' +
              '<span class="goal-value">' + escapeHtml(week.totalLabel) + '</span>' +
              '<span class="goal-of">of ' + escapeHtml(week.goalLabel) + ' goal</span>' +
            '</div>' +
            '<p class="goal-caption">' + windowLine + '<br>' + statusLine + '</p>' +
            '<div class="progress" role="progressbar" aria-label="Weekly study goal progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + week.percent + '" aria-valuetext="' + escapeHtml(week.totalSentence + ' of ' + L.formatDuration(week.goalMinutes) + ' goal, ' + week.percent + ' percent') + '">' +
              '<div class="progress-fill" style="width:' + week.percent + '%"></div>' +
            '</div>' +
            '<div class="progress-meta">' +
              '<span><b>' + week.percent + '%</b> of weekly target</span>' +
              '<span>' + escapeHtml(week.totalSentence) + ' logged</span>' +
            '</div>' +
          '</div>' +
          '<div class="goal-ring" aria-hidden="true">' +
            '<svg viewBox="0 0 120 120" focusable="false">' +
              '<circle class="ring-track" cx="60" cy="60" r="50"></circle>' +
              '<circle class="ring-fill" cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="' + week.percent + ' 100" stroke-opacity="' + (week.percent > 0 ? '1' : '0') + '"></circle>' +
            '</svg>' +
            '<div class="ring-label"><strong>' + week.percent + '%</strong><span>of goal</span></div>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function alertIcon(alert) {
    if (alert.id === 'science') return alert.tone === 'urgent' ? 'clock' : 'check';
    if (alert.id === 'goal') return alert.tone === 'good' ? 'target' : 'clock';
    if (alert.id === 'confidence') return 'heart';
    return alert.tone === 'urgent' ? 'alert' : 'info';
  }

  function alertsCard(data) {
    var rows = data.alerts.map(function (alert) {
      var action = '';
      if (alert.action) {
        action = '<button type="button" class="alert-action" data-action="log-subject" data-subject="' + escapeHtml(alert.action.subject) + '">' + icon('plus', 12) + escapeHtml(alert.action.label) + '</button>';
      }
      return '' +
        '<li class="alert alert-' + escapeHtml(alert.tone) + '" data-alert-id="' + escapeHtml(alert.id) + '">' +
          '<span class="alert-icon" aria-hidden="true">' + icon(alertIcon(alert), 16) + '</span>' +
          '<div class="alert-copy">' +
            '<p class="alert-title">' + escapeHtml(alert.title) + '</p>' +
            '<p class="alert-body">' + escapeHtml(alert.body) + '</p>' +
            action +
          '</div>' +
        '</li>';
    }).join('');
    return '' +
      '<article class="card alerts-card" aria-labelledby="alertsTitle">' +
        '<div class="card-head">' +
          '<div>' +
            '<p class="eyebrow">Smart alerts</p>' +
            '<h2 id="alertsTitle">What needs attention</h2>' +
          '</div>' +
          '<span class="live-pill"><i aria-hidden="true"></i>Live</span>' +
        '</div>' +
        '<ul class="alerts-list">' + rows + '</ul>' +
      '</article>';
  }

  function highlightSubject(title, subject) {
    var safeTitle = escapeHtml(title);
    var safeSubject = escapeHtml(subject);
    var index = safeTitle.indexOf(safeSubject);
    if (index === -1) return safeTitle;
    return safeTitle.slice(0, index) + '<span class="focus-subject">' + safeSubject + '</span>' + safeTitle.slice(index + safeSubject.length);
  }

  function focusCard(focus) {
    if (focus.empty) {
      return '' +
        '<article class="card focus-card" aria-labelledby="focusTitle">' +
          '<div class="focus-top">' +
            '<p class="eyebrow-light">Today’s focus</p>' +
            '<span class="focus-tag">Rule-based coach</span>' +
          '</div>' +
          '<div class="focus-main">' +
            '<div class="focus-copy">' +
              '<h2 id="focusTitle">' + escapeHtml(focus.title) + '</h2>' +
              '<p class="focus-pace">' + escapeHtml(focus.paceText) + '</p>' +
            '</div>' +
          '</div>' +
          '<div class="focus-actions">' +
            '<button type="button" class="btn btn-sun" data-action="add">' + icon('plus', 15) + 'Log your first session</button>' +
          '</div>' +
        '</article>';
    }

    var reasons = focus.reasons.map(function (reason) {
      return '<li>' + icon('check', 12) + escapeHtml(reason) + '</li>';
    }).join('');
    var subjectAttr = escapeHtml(focus.subject);
    return '' +
      '<article class="card focus-card" aria-labelledby="focusTitle">' +
        '<div class="focus-top">' +
          '<p class="eyebrow-light">Today’s focus</p>' +
          '<span class="focus-tag">Rule-based coach</span>' +
        '</div>' +
        '<div class="focus-main">' +
          '<div class="focus-copy">' +
            '<h2 id="focusTitle">' + highlightSubject(focus.title, focus.subject) + '</h2>' +
            '<p class="focus-pace">' + escapeHtml(focus.paceText) + '</p>' +
            '<ul class="focus-reasons" aria-label="Why this subject">' + reasons + '</ul>' +
          '</div>' +
          '<div class="focus-badge" aria-label="Suggested ' + escapeHtml(L.formatFocusMinutes(focus.suggestedMinutes)) + '">' +
            '<span class="focus-badge-num">' + focus.suggestedMinutes + '</span>' +
            '<span class="focus-badge-label">min</span>' +
            '<span class="focus-badge-note">today</span>' +
          '</div>' +
        '</div>' +
        '<div class="focus-actions">' +
          '<button type="button" class="btn btn-sun" data-action="start-timer" data-subject="' + subjectAttr + '">' + icon('play', 13) + 'Start focus timer</button>' +
          '<button type="button" class="btn btn-outline-light" data-action="log-focus" data-subject="' + subjectAttr + '" data-minutes="' + focus.suggestedMinutes + '">Log it instead</button>' +
        '</div>' +
      '</article>';
  }

  function chartCard(week) {
    var breakdown = L.getSubjectBreakdown(state.sessions, todayKey);
    if (!breakdown.length) {
      return '' +
        '<article class="card chart-card" aria-labelledby="chartTitle">' +
          '<div class="card-head">' +
            '<div><p class="eyebrow">Where time went</p><h2 id="chartTitle">Study time by subject</h2></div>' +
            '<span class="tag">Last 7 days</span>' +
          '</div>' +
          '<div class="chart-empty">' +
            '<div class="empty-bars" aria-hidden="true"><i style="--w:86%"></i><i style="--w:60%"></i><i style="--w:38%"></i></div>' +
            '<h3>No study time in the last 7 days yet.</h3>' +
            '<p>Log a session and this chart will show how your week splits across subjects.</p>' +
            '<button type="button" class="btn btn-primary" data-action="add">' + icon('plus', 15) + 'Log a session</button>' +
          '</div>' +
        '</article>';
    }

    var maxMinutes = breakdown[0].minutes;
    var bars = breakdown.map(function (item) {
      var color = colorForSubject(item.subject);
      var width = Math.max(6, Math.round((item.minutes / maxMinutes) * 100));
      var label = item.subject + ': ' + L.formatDuration(item.minutes) + ', ' + item.share + ' percent of weekly study time';
      return '' +
        '<li class="bar-row">' +
          '<div class="bar-meta">' +
            '<span class="subject-name" title="' + escapeHtml(item.subject) + '"><i class="subject-dot" style="background:' + color + '" aria-hidden="true"></i>' + escapeHtml(item.subject) + '</span>' +
            '<span class="bar-value"><strong>' + escapeHtml(L.formatDuration(item.minutes)) + '</strong> · ' + item.share + '%</span>' +
          '</div>' +
          '<div class="bar-track" role="img" aria-label="' + escapeHtml(label) + '">' +
            '<div class="bar-fill" style="width:' + width + '%;background:' + color + '"></div>' +
          '</div>' +
        '</li>';
    }).join('');

    return '' +
      '<article class="card chart-card" aria-labelledby="chartTitle">' +
        '<div class="card-head">' +
          '<div><p class="eyebrow">Where time went</p><h2 id="chartTitle">Study time by subject</h2></div>' +
          '<span class="tag">Last 7 days</span>' +
        '</div>' +
        '<ul class="bar-chart" aria-label="Study time by subject over the last 7 days">' + bars + '</ul>' +
        '<div class="chart-foot">' +
          '<span>' + breakdown.length + ' ' + plural(breakdown.length, 'subject') + ' · ' + week.sessionsInWindow + ' ' + plural(week.sessionsInWindow, 'session') + '</span>' +
          '<span>' + icon('clock', 13) + escapeHtml(week.totalSentence) + ' total</span>' +
        '</div>' +
      '</article>';
  }

  function examMarkup(cd) {
    if (!cd) {
      return '' +
        '<button type="button" class="exam-empty" data-action="edit-exam">' +
          '<span class="exam-icon" aria-hidden="true">' + icon('calendarPlus', 18) + '</span>' +
          '<span class="exam-empty-copy"><strong>Add an exam countdown</strong><small>Keep your next deadline in view.</small></span>' +
          icon('chevronRight', 16) +
        '</button>';
    }
    var past = cd.past;
    var absDays = Math.abs(cd.days);
    var big = past ? 'Past' : cd.days === 0 ? 'Today' : String(cd.days);
    var small = past
      ? (absDays === 1 ? '1 day ago' : absDays + ' days ago')
      : cd.days === 0 ? 'exam day' : cd.days === 1 ? 'day to go' : 'days to go';
    var label = past ? 'Exam passed' : cd.days === 0 ? 'Exam day' : 'Next exam';
    return '' +
      '<div class="exam-box' + (past ? ' is-past' : '') + '">' +
        '<span class="exam-icon" aria-hidden="true">' + icon('calendar', 18) + '</span>' +
        '<div class="exam-copy">' +
          '<span class="exam-label">' + label + '</span>' +
          '<span class="exam-name" title="' + escapeHtml(cd.name) + '">' + escapeHtml(cd.name) + '</span>' +
          '<span class="exam-date">' + escapeHtml(L.formatShortDate(cd.date)) + '</span>' +
        '</div>' +
        '<div class="exam-days" aria-label="' + escapeHtml(cd.label) + '"><strong>' + big + '</strong><span>' + small + '</span></div>' +
        '<button type="button" class="icon-btn exam-edit" data-action="edit-exam" aria-label="Edit exam countdown" title="Edit exam">' + icon('edit', 15) + '</button>' +
      '</div>';
  }

  function rhythmCard() {
    var strip = L.getSevenDayStrip(state.sessions, todayKey);
    var streak = L.getStreak(state.sessions, todayKey);
    var countdown = L.getExamCountdown(state.settings.exam, todayKey);

    var stripLabel = 'Last 7 days of study: ' + strip.days.map(function (day) {
      return (day.isToday ? 'Today' : day.weekday) + ' ' + (day.minutes > 0 ? L.formatDuration(day.minutes) : 'no session');
    }).join(', ');

    var daysHtml = strip.days.map(function (day) {
      return '' +
        '<div class="strip-day' + (day.isToday ? ' is-today' : '') + '" title="' + escapeHtml(day.weekdayLong + ': ' + (day.minutes > 0 ? L.formatDuration(day.minutes) : 'No sessions')) + '">' +
          '<span class="strip-label">' + (day.isToday ? 'Today' : day.weekday) + '</span>' +
          '<div class="strip-track"><div class="strip-bar" style="height:' + day.heightPercent + '%"></div></div>' +
          '<span class="strip-num">' + day.dayNumber + '</span>' +
        '</div>';
    }).join('');

    var streakClass = streak.days === 0 ? ' is-zero' : streak.atRisk ? ' is-risk' : '';
    var streakLabel = streak.days > 0 ? '<b>' + streak.days + '</b> day' + (streak.days === 1 ? '' : 's') + ' streak' : 'No streak yet';

    return '' +
      '<article class="card rhythm-card" aria-labelledby="rhythmTitle">' +
        '<div class="card-head">' +
          '<div><p class="eyebrow">Consistency</p><h2 id="rhythmTitle">Study rhythm</h2></div>' +
          '<span class="streak-pill' + streakClass + '" title="' + escapeHtml(streak.message) + '">' + icon('flame', 15) + streakLabel + '</span>' +
        '</div>' +
        '<div class="week-strip" role="img" aria-label="' + escapeHtml(stripLabel) + '">' + daysHtml + '</div>' +
        '<p class="streak-copy">' + escapeHtml(streak.message) + '</p>' +
        examMarkup(countdown) +
      '</article>';
  }

  function radarMeta(item) {
    if (item.sessionCount === 0) return 'Not logged yet';
    var parts = [];
    if (item.daysSince !== null && item.daysSince >= 3) {
      parts.push('Quiet ' + item.daysSince + ' days');
    }
    if (item.avgConfidence !== null && item.avgConfidence < 2.5) {
      parts.push('Avg confidence ' + item.avgConfidence.toFixed(1) + '/5');
    }
    return parts.length ? parts.join(' · ') : 'Time for a review';
  }

  function radarCard() {
    var items = L.getRevisionRadar(state.sessions, todayKey);
    if (!state.sessions.length) {
      return '' +
        '<article class="card radar-card" aria-labelledby="radarTitle">' +
          '<div class="card-head">' +
            '<div><p class="eyebrow">Spaced review</p><h2 id="radarTitle">Revision radar</h2></div>' +
          '</div>' +
          '<div class="radar-empty">' +
            '<span class="radar-empty-icon" aria-hidden="true">' + icon('book', 22) + '</span>' +
            '<h3>Nothing to review yet.</h3>' +
            '<p>Log a few sessions and this radar will flag subjects that go quiet or feel shaky.</p>' +
            '<button type="button" class="btn btn-primary" data-action="add">' + icon('plus', 15) + 'Log a session</button>' +
          '</div>' +
        '</article>';
    }

    if (!items.length) {
      return '' +
        '<article class="card radar-card" aria-labelledby="radarTitle">' +
          '<div class="card-head">' +
            '<div><p class="eyebrow">Spaced review</p><h2 id="radarTitle">Revision radar</h2></div>' +
            '<span class="tag">All clear</span>' +
          '</div>' +
          '<div class="radar-clear">' +
            '<span class="radar-clear-icon" aria-hidden="true">' + icon('check', 22) + '</span>' +
            '<h3>All clear — nothing needs revision.</h3>' +
            '<p>Every subject was studied in the last 2 days and sits at 2.5 or higher average confidence.</p>' +
          '</div>' +
        '</article>';
    }

    var rows = items.map(function (item) {
      var color = colorForSubject(item.subject);
      var label = 'Log a ' + item.subject + ' session';
      return '' +
        '<li class="radar-item">' +
          '<div class="radar-main">' +
            '<span class="radar-badge" style="background:' + color + '1f;border-color:' + color + '55;color:' + color + '" aria-hidden="true"><i style="background:' + color + '"></i></span>' +
            '<span class="radar-copy">' +
              '<span class="radar-name" title="' + escapeHtml(item.subject) + '">' + escapeHtml(item.subject) + '</span>' +
              '<span class="radar-meta">' + escapeHtml(radarMeta(item)) + '</span>' +
            '</span>' +
          '</div>' +
          '<button type="button" class="radar-add" data-action="log-subject" data-subject="' + escapeHtml(item.subject) + '" aria-label="' + escapeHtml(label) + '" title="' + escapeHtml(label) + '">' + icon('plus', 16) + '</button>' +
        '</li>';
    }).join('');

    return '' +
      '<article class="card radar-card" aria-labelledby="radarTitle">' +
        '<div class="card-head">' +
          '<div><p class="eyebrow">Spaced review</p><h2 id="radarTitle">Revision radar</h2></div>' +
          '<span class="tag">' + items.length + ' flagged</span>' +
        '</div>' +
        '<ul class="radar-list">' + rows + '</ul>' +
        '<p class="radar-note">' + icon('info', 13) + ' Quiet 3+ days or below 2.5 avg confidence.</p>' +
      '</article>';
  }

  /* ------------------------------------------------------------------ */
  /* History, filters, and mobile-friendly rows                           */
  /* ------------------------------------------------------------------ */

  ICON_PATHS.search = '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>';

  function subjectListFromState() {
    return L.getSubjectStats(state.sessions, todayKey).map(function (entry) {
      return entry.subject;
    });
  }

  function hasActiveFilters() {
    return Boolean(filters.query.trim() || filters.subject !== 'all' || filters.from || filters.to);
  }

  function syncSubjectFilterOptions() {
    var select = byId('filterSubject');
    if (!select) return;
    var subjects = subjectListFromState();
    var currentKey = filters.subject === 'all' ? 'all' : L.subjectKey(filters.subject);
    if (currentKey !== 'all' && !subjects.some(function (name) { return L.subjectKey(name) === currentKey; })) {
      filters.subject = 'all';
      currentKey = 'all';
    }
    var html = '<option value="all">All subjects</option>';
    subjects.forEach(function (name) {
      var key = L.subjectKey(name);
      html += '<option value="' + escapeHtml(key) + '">' + escapeHtml(name) + '</option>';
    });
    select.innerHTML = html;
    select.value = currentKey;
  }

  function syncFilterInputs() {
    byId('filterSearch').value = filters.query;
    byId('filterFrom').value = filters.from;
    byId('filterTo').value = filters.to;
    syncSubjectFilterOptions();
  }

  function resetFilters(syncInputs) {
    filters = { query: '', subject: 'all', from: '', to: '' };
    if (syncInputs !== false) syncFilterInputs();
  }

  function historyEmptyMarkup() {
    return '' +
      '<div class="history-empty">' +
        '<span class="empty-art" aria-hidden="true">' + icon('book', 30) + '</span>' +
        '<h3>No study sessions yet.</h3>' +
        '<p>Log your first session above and StudySprint starts shaping your week — target progress, alerts, chart and focus.</p>' +
        '<button type="button" class="btn btn-primary" data-action="add">' + icon('plus', 15) + 'Log your first session</button>' +
      '</div>';
  }

  function filterEmptyMarkup(title, body) {
    return '' +
      '<div class="filter-empty">' +
        '<span class="empty-art" aria-hidden="true">' + icon('search', 30) + '</span>' +
        '<h3>' + escapeHtml(title) + '</h3>' +
        '<p>' + escapeHtml(body) + '</p>' +
        '<button type="button" class="btn btn-soft" data-action="clear-filters">Clear all filters</button>' +
      '</div>';
  }

  function historyTableMarkup(items) {
    var rows = items.map(function (session) {
      var color = colorForSubject(session.subject);
      var dateLabel = L.getDateLabel(session.date, todayKey);
      var confidence = session.confidence;
      var band = confidence <= 2 ? 'is-low' : confidence <= 3 ? 'is-mid' : 'is-high';
      var dots = '';
      for (var n = 1; n <= 5; n += 1) {
        dots += '<span class="conf-dot' + (n <= confidence ? ' is-on' : '') + '"></span>';
      }
      var subject = escapeHtml(session.subject);
      var dateFull = escapeHtml(dateLabel.full);
      var id = escapeHtml(session.id);
      return '' +
        '<tr data-session-id="' + id + '">' +
          '<td class="cell-date">' +
            '<span class="date-main">' + escapeHtml(dateLabel.primary) + '</span>' +
            '<span class="date-sub">' + escapeHtml(dateLabel.secondary) + '</span>' +
          '</td>' +
          '<td class="cell-subject">' +
            '<span class="subject-tag" style="--sc:' + color + '"><i style="background:' + color + '" aria-hidden="true"></i><b>' + subject + '</b></span>' +
          '</td>' +
          '<td class="cell-minutes"><span class="minutes-value">' + escapeHtml(L.formatDuration(session.minutes)) + '</span></td>' +
          '<td class="cell-confidence">' +
            '<span class="conf ' + band + '" role="img" aria-label="Confidence ' + confidence + ' out of 5">' +
              '<span class="conf-dots" aria-hidden="true">' + dots + '</span><b>' + confidence + '/5</b>' +
            '</span>' +
          '</td>' +
          '<td class="cell-actions">' +
            '<button type="button" class="icon-btn" data-action="edit-session" data-id="' + id + '" aria-label="Edit ' + subject + ' on ' + dateFull + '" title="Edit session">' + icon('edit', 16) + '</button>' +
            '<button type="button" class="icon-btn icon-btn-danger" data-action="delete-session" data-id="' + id + '" aria-label="Delete ' + subject + ' on ' + dateFull + '" title="Delete session">' + icon('trash', 16) + '</button>' +
          '</td>' +
        '</tr>';
    }).join('');

    return '' +
      '<table class="session-table">' +
        '<caption class="sr-only">Saved study sessions, newest first</caption>' +
        '<thead><tr>' +
          '<th scope="col">Date</th><th scope="col">Subject</th><th scope="col">Minutes</th><th scope="col">Confidence</th><th scope="col"><span class="sr-only">Actions</span></th>' +
        '</tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
      '</table>';
  }

  function renderHistory() {
    var result = L.filterSessions(state.sessions, filters);
    var total = state.sessions.length;
    var items = result.items;
    var active = hasActiveFilters();
    var notice = byId('filterNotice');
    var count = byId('historyCount');
    var summary = byId('filterSummary');
    var content = byId('historyContent');

    if (result.invalidRange) {
      notice.textContent = '“From” is after “To”. Flip the dates to bring your sessions back.';
      notice.hidden = false;
    } else {
      notice.hidden = true;
      notice.textContent = '';
    }

    syncSubjectFilterOptions();

    var last7Start = L.addDays(todayKey, -6);
    var last7Active = filters.from === last7Start && filters.to === todayKey;
    var last7Btn = byId('last7Btn');
    last7Btn.classList.toggle('is-active', last7Active);
    last7Btn.setAttribute('aria-pressed', last7Active ? 'true' : 'false');
    byId('clearFiltersBtn').disabled = !active;

    if (result.invalidRange) {
      count.textContent = total + ' ' + plural(total, 'session') + ' saved';
      summary.textContent = 'Fix the date range to see your sessions.';
      content.innerHTML = filterEmptyMarkup('That date range is backwards.', 'The “From” date comes after the “To” date. Adjust either one, or clear filters to see every session.');
      return;
    }

    if (active) {
      count.textContent = items.length + ' of ' + total;
      summary.textContent = 'Showing ' + items.length + ' of ' + total + ' ' + plural(total, 'session') + (filters.query.trim() ? ' matching “' + filters.query.trim() + '”' : '');
    } else {
      count.textContent = total + ' ' + plural(total, 'session');
      summary.textContent = total ? 'Newest first · ' + total + ' ' + plural(total, 'session') + ' saved in this browser' : 'No sessions saved yet — your log will appear here.';
    }

    if (!total && !active) {
      content.innerHTML = historyEmptyMarkup();
      return;
    }
    if (!items.length) {
      content.innerHTML = filterEmptyMarkup('No sessions match these filters.', 'Try a different subject, shorten the search, or widen the date range to find your session.');
      return;
    }
    content.innerHTML = historyTableMarkup(items);
  }

  /* ------------------------------------------------------------------ */
  /* Toast, confetti, dialogs, confirm                                   */
  /* ------------------------------------------------------------------ */

  function hideToast() {
    if (toastTimeout) {
      clearTimeout(toastTimeout);
      toastTimeout = null;
    }
    var toast = byId('toast');
    var action = byId('toastAction');
    if (!toast) return;
    toast.hidden = true;
    if (action) {
      action.hidden = true;
      action.onclick = null;
    }
    toastActionHandler = null;
  }

  function showToast(message, options) {
    var opts = options || {};
    if (toastTimeout) {
      clearTimeout(toastTimeout);
      toastTimeout = null;
    }
    var toast = byId('toast');
    var text = byId('toastText');
    var action = byId('toastAction');
    if (!toast || !text || !action) return;

    text.textContent = message;
    action.hidden = true;
    action.onclick = null;
    toastActionHandler = null;

    if (opts.actionLabel && typeof opts.onAction === 'function') {
      action.textContent = opts.actionLabel;
      action.hidden = false;
      toastActionHandler = opts.onAction;
      action.onclick = function () {
        var handler = toastActionHandler;
        hideToast();
        if (handler) handler();
      };
    }

    toast.hidden = false;
    // Restart the entrance animation if a toast is already on screen.
    toast.style.animation = 'none';
    void toast.offsetWidth;
    toast.style.animation = '';
    toastTimeout = setTimeout(hideToast, opts.duration || 4200);
  }

  function launchConfetti() {
    if (prefersReducedMotion()) return;
    var layer = byId('confettiLayer');
    if (!layer) return;
    var colors = ['#f4be3f', '#ef6a52', '#1f9a82', '#3f7fbf', '#fff8e8'];
    var fragment = document.createDocumentFragment();
    for (var i = 0; i < 76; i += 1) {
      var piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.setProperty('--c', colors[i % colors.length]);
      piece.style.setProperty('--x', Math.round((Math.random() * 2 - 1) * 280) + 'px');
      piece.style.setProperty('--r', Math.round((Math.random() * 2 - 1) * 560) + 'deg');
      piece.style.setProperty('--d', Math.round(Math.random() * 160) + 'ms');
      piece.style.left = (50 + (Math.random() * 36 - 18)) + '%';
      piece.style.animationDuration = (1100 + Math.round(Math.random() * 700)) + 'ms';
      if (i % 3 === 0) piece.style.borderRadius = '50%';
      fragment.appendChild(piece);
    }
    layer.innerHTML = '';
    layer.appendChild(fragment);
    setTimeout(function () {
      layer.innerHTML = '';
    }, 2500);
  }

  function syncModalClass() {
    var anyOpen = Array.prototype.some.call(document.querySelectorAll('dialog'), function (dialog) {
      return dialog.open;
    });
    document.body.classList.toggle('modal-open', anyOpen);
  }

  function closeOtherDialogs(except) {
    Array.prototype.forEach.call(document.querySelectorAll('dialog[open]'), function (dialog) {
      if (dialog !== except) dialog.close();
    });
  }

  function openDialog(dialog, focusEl) {
    hideToast();
    closeOtherDialogs(dialog);
    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    syncModalClass();
    if (focusEl) {
      setTimeout(function () {
        if (dialog.open && document.contains(focusEl)) focusEl.focus({ preventScroll: true });
      }, 30);
    }
  }

  function askConfirm(options) {
    var opts = options || {};
    return new Promise(function (resolve) {
      if (confirmResolver) {
        var previous = confirmResolver;
        confirmResolver = null;
        previous(false);
      }
      confirmResolver = resolve;
      hideToast();
      byId('confirmTitle').textContent = opts.title || 'Are you sure?';
      byId('confirmMessage').textContent = opts.message || '';
      var okBtn = byId('confirmOkBtn');
      okBtn.textContent = opts.confirmLabel || 'Confirm';
      okBtn.className = 'btn ' + (opts.danger === false ? 'btn-primary' : 'btn-danger');
      var dialog = byId('confirmDialog');
      if (!dialog.open) dialog.showModal();
      syncModalClass();
      setTimeout(function () {
        if (dialog.open) okBtn.focus({ preventScroll: true });
      }, 30);
    });
  }

  function setupDialogs() {
    var confirmDialog = byId('confirmDialog');
    Array.prototype.forEach.call(document.querySelectorAll('dialog'), function (dialog) {
      dialog.addEventListener('close', syncModalClass);
      dialog.addEventListener('click', function (event) {
        if (event.target === dialog) dialog.close();
      });
    });
    confirmDialog.addEventListener('close', function () {
      syncModalClass();
      if (confirmResolver) {
        var resolve = confirmResolver;
        confirmResolver = null;
        resolve(false);
      }
    });
    byId('confirmOkBtn').addEventListener('click', function () {
      var resolve = confirmResolver;
      confirmResolver = null;
      confirmDialog.close();
      syncModalClass();
      if (resolve) resolve(true);
    });
    byId('confirmCancelBtn').addEventListener('click', function () {
      var resolve = confirmResolver;
      confirmResolver = null;
      confirmDialog.close();
      syncModalClass();
      if (resolve) resolve(false);
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-close-dialog]'), function (button) {
      button.addEventListener('click', function () {
        var dialog = button.closest('dialog');
        if (dialog) dialog.close();
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Form errors & state mutation helpers                                */
  /* ------------------------------------------------------------------ */

  var SESSION_FIELDS = ['date', 'minutes', 'subject', 'confidence'];
  var GOAL_FIELDS = ['hours'];
  var EXAM_FIELDS = ['name', 'date'];

  function clearFormErrors(form, fields) {
    fields.forEach(function (field) {
      var errorEl = form.querySelector('[data-error-for="' + field + '"]');
      if (errorEl) {
        errorEl.hidden = true;
        errorEl.textContent = '';
      }
      Array.prototype.forEach.call(form.querySelectorAll('[data-field="' + field + '"]'), function (input) {
        input.removeAttribute('aria-invalid');
      });
    });
  }

  function clearFormFieldError(form, field) {
    clearFormErrors(form, [field]);
  }

  function showFormErrors(form, fields, errors) {
    clearFormErrors(form, fields);
    var firstInvalid = null;
    fields.forEach(function (field) {
      if (errors[field]) {
        var errorEl = form.querySelector('[data-error-for="' + field + '"]');
        if (errorEl) {
          errorEl.textContent = errors[field];
          errorEl.hidden = false;
        }
        if (!firstInvalid) firstInvalid = field;
      }
    });
    fields.forEach(function (field) {
      if (!errors[field]) return;
      Array.prototype.forEach.call(form.querySelectorAll('[data-field="' + field + '"]'), function (input) {
        input.setAttribute('aria-invalid', 'true');
      });
    });
    if (firstInvalid) {
      var focusTarget = form.querySelector('[data-field="' + firstInvalid + '"]');
      if (focusTarget) focusTarget.focus();
    }
  }

  function sortSessions() {
    state.sessions.sort(L.compareSessionsNewest);
  }

  function getSessionById(id) {
    for (var i = 0; i < state.sessions.length; i += 1) {
      if (state.sessions[i].id === id) return state.sessions[i];
    }
    return null;
  }

  function updateSubjectDatalist() {
    var datalist = byId('subjectList');
    if (!datalist) return;
    var names = [];
    var seen = {};
    L.SUBJECT_PRESETS.concat(subjectListFromState()).forEach(function (name) {
      var key = L.subjectKey(name);
      if (!key || seen[key]) return;
      seen[key] = true;
      names.push(L.canonicalSubject(name));
    });
    names.sort(function (a, b) { return a.localeCompare(b, 'en', { sensitivity: 'base' }); });
    datalist.innerHTML = names.map(function (name) {
      return '<option value="' + escapeHtml(name) + '"></option>';
    }).join('');
  }

  /* ------------------------------------------------------------------ */
  /* Session dialog + add / edit / delete                                */
  /* ------------------------------------------------------------------ */

  function renderSubjectChips() {
    var wrap = byId('sessionSubjectChips');
    if (!wrap) return;
    wrap.innerHTML = QUICK_SUBJECTS.map(function (name) {
      return '<button type="button" class="chip" data-subject-preset="' + escapeHtml(name) + '" aria-pressed="false">' + escapeHtml(name) + '</button>';
    }).join('');
  }

  function updateSessionChips() {
    var form = byId('sessionForm');
    var today = currentToday();
    var dateVal = byId('sessionDate').value;
    var minutesVal = byId('sessionMinutes').value.trim();
    var currentSubject = L.subjectKey(byId('sessionSubject').value || '');

    Array.prototype.forEach.call(form.querySelectorAll('[data-date-offset]'), function (chip) {
      var active = dateVal === L.addDays(today, -Number(chip.dataset.dateOffset));
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    Array.prototype.forEach.call(form.querySelectorAll('[data-minutes]'), function (chip) {
      var active = minutesVal !== '' && Number(minutesVal) === Number(chip.dataset.minutes);
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    Array.prototype.forEach.call(form.querySelectorAll('[data-subject-preset]'), function (chip) {
      var active = currentSubject !== '' && currentSubject === L.subjectKey(chip.dataset.subjectPreset);
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function openSessionDialog(options) {
    checkDayRollover();
    var opts = options || {};
    var form = byId('sessionForm');
    var editing = opts.mode === 'edit';
    var session = editing ? getSessionById(opts.id) : null;
    if (editing && !session) {
      showToast('That session is no longer in your log.');
      return;
    }

    editingSessionId = session ? session.id : null;
    form.reset();
    clearFormErrors(form, SESSION_FIELDS);
    updateSubjectDatalist();

    var today = currentToday();
    var dateInput = byId('sessionDate');
    dateInput.min = L.addDays(today, -L.MAX_LOOKBACK_DAYS);
    dateInput.max = today;

    byId('sessionDialogEyebrow').textContent = editing ? 'Edit entry' : 'New entry';
    byId('sessionDialogTitle').textContent = editing ? 'Edit study session' : 'Log a study session';
    byId('sessionSubmitBtn').textContent = editing ? 'Save changes' : 'Save session';

    if (session) {
      dateInput.value = session.date;
      byId('sessionMinutes').value = String(session.minutes);
      byId('sessionSubject').value = session.subject;
      Array.prototype.forEach.call(form.querySelectorAll('input[name="confidence"]'), function (radio) {
        radio.checked = Number(radio.value) === Number(session.confidence);
      });
    } else {
      dateInput.value = opts.date && L.isDateKey(opts.date) ? opts.date : today;
      byId('sessionMinutes').value = opts.minutes != null ? String(opts.minutes) : '';
      byId('sessionSubject').value = opts.subject || '';
    }

    updateSessionChips();
    var focusEl = opts.subject || opts.minutes != null ? byId('sessionMinutes') : byId('sessionSubject');
    openDialog(byId('sessionDialog'), focusEl);
  }

  function submitSessionForm(event) {
    event.preventDefault();
    checkDayRollover();
    var form = byId('sessionForm');
    var today = currentToday();
    var dateInput = byId('sessionDate');
    dateInput.min = L.addDays(today, -L.MAX_LOOKBACK_DAYS);
    dateInput.max = today;

    var checkedConfidence = form.querySelector('input[name="confidence"]:checked');
    var validation = L.validateSessionInput({
      date: dateInput.value,
      subject: byId('sessionSubject').value,
      minutes: byId('sessionMinutes').value,
      confidence: checkedConfidence ? checkedConfidence.value : ''
    }, {
      todayKey: today,
      existingSessions: state.sessions,
      editingId: editingSessionId
    });

    if (!validation.valid) {
      showFormErrors(form, SESSION_FIELDS, validation.errors);
      return;
    }

    var beforeWeek = L.getWeekStats(state.sessions, todayKey, state.settings.weeklyGoalHours);
    var value = validation.value;
    var nowIso = new Date().toISOString();
    var isEdit = Boolean(editingSessionId);
    var saved = false;

    if (isEdit) {
      var existing = getSessionById(editingSessionId);
      if (!existing) {
        byId('sessionDialog').close();
        editingSessionId = null;
        renderAll();
        showToast('That session was already removed.');
        return;
      }
      existing.date = value.date;
      existing.subject = value.subject;
      existing.minutes = value.minutes;
      existing.confidence = value.confidence;
      existing.updatedAt = nowIso;
    } else {
      state.sessions.push({
        id: S.createId(),
        date: value.date,
        subject: value.subject,
        minutes: value.minutes,
        confidence: value.confidence,
        createdAt: nowIso,
        updatedAt: nowIso
      });
    }

    sortSessions();
    markAsUserData();
    saved = persist();
    var afterWeek = L.getWeekStats(state.sessions, todayKey, state.settings.weeklyGoalHours);

    byId('sessionDialog').close();
    editingSessionId = null;
    syncModalClass();
    renderAll();

    if (!saved) {
      showToast(isEdit ? 'Session updated for this tab only — browser storage is unavailable.' : 'Session logged for this tab only — browser storage is unavailable.');
      return;
    }
    if (!beforeWeek.goalMet && afterWeek.goalMet) {
      launchConfetti();
      showToast('Weekly goal hit — ' + L.formatDuration(afterWeek.totalMinutes) + ' logged!', { duration: 5400 });
    } else {
      showToast(isEdit ? 'Session updated.' : 'Session logged: ' + L.formatDuration(value.minutes) + ' of ' + value.subject + '.');
    }
  }

  function requestDeleteSession(id) {
    var session = getSessionById(id);
    if (!session) return;
    var dateLabel = L.getDateLabel(session.date, todayKey);
    askConfirm({
      title: 'Delete this session?',
      message: session.subject + ' · ' + L.formatDuration(session.minutes) + ' · confidence ' + session.confidence + '/5 · ' + dateLabel.full + '. You can undo right after deleting.',
      confirmLabel: 'Delete session',
      danger: true
    }).then(function (ok) {
      if (!ok) return;
      checkDayRollover();
      var index = -1;
      for (var i = 0; i < state.sessions.length; i += 1) {
        if (state.sessions[i].id === id) { index = i; break; }
      }
      if (index === -1) return;

      var removed = state.sessions[index];
      var previousDemo = state.meta.isDemo;
      state.sessions.splice(index, 1);
      markAsUserData();
      var saved = persist();
      renderAll();

      var heading = byId('historyTitle');
      if (heading) heading.focus({ preventScroll: true });

      if (!saved) {
        showToast('Removed for this tab only — browser storage is unavailable.');
        return;
      }
      showToast('Deleted ' + removed.subject + ' · ' + L.formatDuration(removed.minutes) + '.', {
        actionLabel: 'Undo',
        duration: 7000,
        onAction: function () {
          if (getSessionById(removed.id)) return;
          state.sessions.push(removed);
          sortSessions();
          state.meta.isDemo = previousDemo;
          var undone = persist();
          renderAll();
          showToast(undone ? 'Session restored.' : 'Session restored for this tab only — browser storage is unavailable.');
        }
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Weekly goal dialog                                                  */
  /* ------------------------------------------------------------------ */

  function updateGoalChips() {
    var input = byId('goalHours');
    var value = input.value.trim();
    Array.prototype.forEach.call(byId('goalForm').querySelectorAll('[data-goal]'), function (chip) {
      var active = value !== '' && Number(value) === Number(chip.dataset.goal);
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function openGoalDialog() {
    checkDayRollover();
    var form = byId('goalForm');
    clearFormErrors(form, GOAL_FIELDS);
    byId('goalHours').value = String(state.settings.weeklyGoalHours);
    updateGoalChips();
    openDialog(byId('goalDialog'), byId('goalHours'));
  }

  function submitGoalForm(event) {
    event.preventDefault();
    checkDayRollover();
    var form = byId('goalForm');
    var validation = L.validateGoalInput(byId('goalHours').value);
    if (!validation.valid) {
      showFormErrors(form, GOAL_FIELDS, { hours: validation.error });
      return;
    }

    var beforeWeek = L.getWeekStats(state.sessions, todayKey, state.settings.weeklyGoalHours);
    state.settings.weeklyGoalHours = validation.value;
    markAsUserData();
    var saved = persist();
    var afterWeek = L.getWeekStats(state.sessions, todayKey, state.settings.weeklyGoalHours);
    byId('goalDialog').close();
    syncModalClass();
    renderAll();

    if (!saved) {
      showToast('Goal updated for this tab only — browser storage is unavailable.');
    } else if (!beforeWeek.goalMet && afterWeek.goalMet) {
      launchConfetti();
      showToast('Goal set to ' + L.formatGoalHours(validation.value) + ' — target met!', { duration: 5000 });
    } else {
      showToast('Weekly goal set to ' + L.formatGoalHours(validation.value) + '.');
    }
  }

  /* ------------------------------------------------------------------ */
  /* Exam countdown dialog                                               */
  /* ------------------------------------------------------------------ */

  function openExamDialog() {
    checkDayRollover();
    var form = byId('examForm');
    clearFormErrors(form, EXAM_FIELDS);
    var exam = state.settings.exam;
    byId('examName').value = exam ? exam.name : '';
    byId('examDate').value = exam ? exam.date : '';
    byId('examDate').min = currentToday();
    byId('removeExamBtn').hidden = !exam;
    openDialog(byId('examDialog'), byId('examName'));
  }

  function submitExamForm(event) {
    event.preventDefault();
    checkDayRollover();
    var form = byId('examForm');
    var today = currentToday();
    var validation = L.validateExamInput({
      name: byId('examName').value,
      date: byId('examDate').value
    }, { todayKey: today });
    if (!validation.valid) {
      showFormErrors(form, EXAM_FIELDS, validation.errors);
      return;
    }

    state.settings.exam = { name: validation.value.name, date: validation.value.date };
    markAsUserData();
    var saved = persist();
    byId('examDialog').close();
    syncModalClass();
    renderAll();
    showToast(saved ? 'Exam countdown saved: ' + validation.value.name + '.' : 'Exam saved for this tab only — browser storage is unavailable.');
  }

  function removeExam() {
    if (!state.settings.exam) return;
    askConfirm({
      title: 'Remove exam countdown?',
      message: 'Your study sessions and weekly goal stay exactly as they are. You can add the countdown again anytime.',
      confirmLabel: 'Remove countdown',
      danger: true
    }).then(function (ok) {
      if (!ok) return;
      state.settings.exam = null;
      markAsUserData();
      var saved = persist();
      var dialog = byId('examDialog');
      if (dialog.open) dialog.close();
      syncModalClass();
      renderAll();
      showToast(saved ? 'Exam countdown removed.' : 'Exam removed for this tab only — browser storage is unavailable.');
    });
  }

  /* ------------------------------------------------------------------ */
  /* Data dialog: export, sample data, clear everything                  */
  /* ------------------------------------------------------------------ */

  function updateDataDialogUi() {
    var status = byId('dataStatus');
    var text = byId('dataStatusText');
    if (!status || !text) return;
    status.classList.remove('is-local');
    if (!storageOk) {
      text.textContent = 'Browser storage is blocked in this tab. Everything works right now, but changes won’t survive a reload.';
    } else if (state.meta.isDemo) {
      text.textContent = 'Sample data is loaded — all fictional and seeded around today so the alerts are ready to show.';
    } else {
      status.classList.add('is-local');
      text.textContent = 'Saved in this browser only — ' + state.sessions.length + ' ' + plural(state.sessions.length, 'session') + ' stored. Nothing leaves this device.';
    }
  }

  function openDataDialog() {
    checkDayRollover();
    updateDataDialogUi();
    openDialog(byId('dataDialog'), byId('exportDataBtn'));
  }

  function handleExportData() {
    var today = currentToday();
    var payload = S.exportPayload(state, new Date().toISOString());
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var filename = 'studysprint-backup-' + today + '.json';
    var link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.rel = 'noopener';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);

    var status = byId('dataStatus');
    if (status) status.classList.add('is-local');
    var text = byId('dataStatusText');
    if (text) text.textContent = 'Backup downloaded as ' + filename + '. Keep it somewhere safe.';
    showToast('Backup downloaded: ' + filename);
  }

  function handleLoadSample() {
    askConfirm({
      title: 'Load sample data?',
      message: 'This replaces your current sessions, weekly goal and exam with the fictional two-week demo seeded around today. Export a backup first if you want to keep your log.',
      confirmLabel: 'Load sample data',
      danger: false
    }).then(function (ok) {
      if (!ok) return;
      todayKey = currentToday();
      state = S.createSampleState(todayKey, new Date());
      resetFilters(true);
      resetTimerState();
      var saved = persist();
      var dataDialog = byId('dataDialog');
      if (dataDialog.open) dataDialog.close();
      syncModalClass();
      renderAll();
      showToast(saved ? 'Sample data loaded — alerts and demo log are ready.' : 'Sample data loaded for this tab only — browser storage is unavailable.');
    });
  }

  function handleClearData() {
    askConfirm({
      title: 'Clear everything?',
      message: 'This removes every study session, resets your weekly goal to 10 hours and clears the exam countdown. It can’t be undone — export a backup first if you need one.',
      confirmLabel: 'Clear everything',
      danger: true
    }).then(function (ok) {
      if (!ok) return;
      todayKey = currentToday();
      state = S.createEmptyState(S.DEFAULT_GOAL_HOURS);
      resetFilters(true);
      resetTimerState();
      var saved = persist();
      var dataDialog = byId('dataDialog');
      if (dataDialog.open) dataDialog.close();
      syncModalClass();
      renderAll();
      showToast(saved ? 'Everything cleared — your fresh planner is ready.' : 'Cleared for this tab only — browser storage is unavailable.');
    });
  }

  /* ------------------------------------------------------------------ */
  /* Focus timer                                                         */
  /* ------------------------------------------------------------------ */

  var stepTimer = null;
  var SCORE_LABELS = ['Lost', 'Shaky', 'Fair', 'Solid', 'Ace'];

  function stopTimerInterval() {
    if (stepTimer) {
      clearInterval(stepTimer);
      stepTimer = null;
    }
  }

  function startTimerInterval() {
    stopTimerInterval();
    stepTimer = setInterval(syncTimer, 250);
  }

  function initAudio() {
    try {
      var AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioCtx) audioCtx = new AudioCtor();
      if (audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') {
        var resumed = audioCtx.resume();
        if (resumed && typeof resumed.catch === 'function') resumed.catch(function () {});
      }
    } catch (error) {
      /* Sound is a nice-to-have; the visual finish state still works. */
    }
  }

  function playTimerChime() {
    if (!audioCtx) return;
    try {
      var startAt = audioCtx.currentTime + 0.02;
      [523.25, 659.25, 783.99].forEach(function (frequency, index) {
        var oscillator = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        var begin = startAt + index * 0.16;
        var end = begin + 0.34;
        gain.gain.setValueAtTime(0.0001, begin);
        gain.gain.exponentialRampToValueAtTime(0.14, begin + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, end);
        oscillator.connect(gain);
        gain.connect(audioCtx.destination);
        oscillator.start(begin);
        oscillator.stop(end + 0.02);
      });
    } catch (error) {
      /* Ignore audio errors. */
    }
  }

  function formatTimerClock(ms) {
    var totalSeconds = Math.max(0, Math.ceil(ms / 1000));
    var minutes = Math.floor(totalSeconds / 60);
    var seconds = totalSeconds % 60;
    return String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
  }

  function timerSubjectOptions() {
    var names = [];
    var seen = {};
    subjectListFromState().concat(QUICK_SUBJECTS).forEach(function (name) {
      var key = L.subjectKey(name);
      if (!key || seen[key]) return;
      seen[key] = true;
      names.push(L.canonicalSubject(name));
    });
    var currentKey = L.subjectKey(timer.subject || '');
    if (currentKey && !seen[currentKey]) {
      names.push(L.canonicalSubject(timer.subject));
      seen[currentKey] = true;
    }
    if (!names.length) names.push('General revision');
    return names;
  }

  function ensureTimerSubject() {
    var options = timerSubjectOptions();
    var key = L.subjectKey(timer.subject || '');
    var exists = options.some(function (name) { return L.subjectKey(name) === key; });
    if (!exists) timer.subject = options[0];
    return options;
  }

  function timerRingOffset() {
    if (timer.status === 'finished') return 0;
    var total = timer.selectedMinutes * 60000;
    if (!total) return 0;
    var fraction = Math.max(0, Math.min(1, timer.remainingMs / total));
    return Math.round((1 - fraction) * 1000) / 10;
  }

  function timerFaceMarkup() {
    var clock = formatTimerClock(timer.status === 'finished' ? 0 : timer.remainingMs);
    var sub = timer.status === 'idle' ? 'ready' : timer.status === 'running' ? 'focusing' : timer.status === 'paused' ? 'paused' : 'complete';
    return '' +
      '<div class="timer-face">' +
        '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">' +
          '<circle class="timer-track" cx="60" cy="60" r="52"></circle>' +
          '<circle class="timer-ring" id="timerRing" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="100" stroke-dashoffset="' + timerRingOffset() + '"></circle>' +
        '</svg>' +
        '<div class="timer-readout">' +
          '<span id="timerDisplay" role="timer">' + clock + '</span>' +
          '<small>' + sub + '</small>' +
        '</div>' +
      '</div>';
  }

  function timerHeaderMarkup(statusLabel) {
    return '' +
      '<div class="card-head">' +
        '<div><p class="eyebrow">Focus timer</p><h2 id="timerTitle">One sprint at a time</h2></div>' +
        '<span class="timer-status" aria-live="polite">' + statusLabel + '</span>' +
      '</div>';
  }

  function resetTimerState() {
    stopTimerInterval();
    timer.status = 'idle';
    timer.endAt = null;
    timer.confidence = 3;
    timer.selectedMinutes = 25;
    timer.subject = 'Science';
    timer.remainingMs = 25 * 60000;
  }

  function updateTimerNavState() {
    var dot = byId('sprintNavDot');
    var status = byId('sprintNavStatus');
    if (!dot) return;
    var running = timer.status === 'running';
    var paused = timer.status === 'paused';
    var finished = timer.status === 'finished';
    dot.hidden = !(running || paused || finished);
    dot.classList.toggle('is-paused', paused);
    dot.classList.toggle('is-finished', finished);
    if (status) {
      status.textContent = running
        ? ' — focus timer running'
        : paused
          ? ' — focus timer paused'
          : finished
            ? ' — focus timer complete'
            : '';
    }
  }

  function renderTimer() {
    var mount = byId('timerMount');
    if (!mount) return;
    var subjects = ensureTimerSubject();
    var html;

    if (timer.status === 'finished') {
      var scores = [1, 2, 3, 4, 5].map(function (n) {
        var selected = Number(timer.confidence) === n;
        return '<button type="button" class="score-btn' + (selected ? ' is-selected' : '') + '" data-action="timer-confidence" data-score="' + n + '" aria-pressed="' + (selected ? 'true' : 'false') + '" aria-label="Confidence ' + n + ' out of 5 — ' + SCORE_LABELS[n - 1] + '">' + n + '</button>';
      }).join('');
      html = '' +
        '<article class="card timer-card is-finished" aria-labelledby="timerTitle">' +
          timerHeaderMarkup('Complete') +
          timerFaceMarkup() +
          '<div class="timer-finish">' +
            '<p class="timer-finish-title">Log ' + timer.selectedMinutes + ' min of ' + escapeHtml(timer.subject) + '?</p>' +
            '<div class="timer-confidence" role="group" aria-label="How confident did that session feel?">' + scores + '</div>' +
            '<button type="button" class="btn btn-primary timer-log-btn" data-action="timer-log">' + icon('check', 15) + 'Log completed session</button>' +
            '<button type="button" class="btn btn-ghost timer-log-btn timer-secondary" data-action="timer-reset">Reset timer</button>' +
          '</div>' +
        '</article>';
      mount.innerHTML = html;
      updateTimerNavState();
      return;
    }

    var locked = timer.status !== 'idle';
    var statusLabel = timer.status === 'running' ? 'Focusing' : timer.status === 'paused' ? 'Paused' : 'Ready';
    var cardClass = timer.status === 'running' ? ' is-running' : timer.status === 'paused' ? ' is-paused' : '';
    var subjectOptions = subjects.map(function (name) {
      var selected = L.subjectKey(name) === L.subjectKey(timer.subject);
      return '<option value="' + escapeHtml(name) + '"' + (selected ? ' selected' : '') + '>' + escapeHtml(name) + '</option>';
    }).join('');
    var presets = timer.presets.map(function (minutes) {
      var active = timer.selectedMinutes === minutes;
      return '<button type="button" class="preset-btn" data-action="timer-preset" data-minutes="' + minutes + '" aria-pressed="' + (active ? 'true' : 'false') + '"' + (locked ? ' disabled' : '') + '>' + minutes + 'm</button>';
    }).join('');
    var toggleLabel = timer.status === 'running'
      ? icon('pause', 14) + 'Pause'
      : timer.status === 'paused'
        ? icon('play', 13) + 'Resume'
        : icon('play', 13) + 'Start focus';

    html = '' +
      '<article class="card timer-card' + cardClass + '" aria-labelledby="timerTitle">' +
        timerHeaderMarkup(statusLabel) +
        '<div class="timer-setup">' +
          '<div class="timer-presets" role="group" aria-label="Session length">' + presets + '</div>' +
          '<div class="timer-subject-wrap">' +
            '<span class="select-icon" aria-hidden="true">' + icon('book', 15) + '</span>' +
            '<select id="timerSubject" aria-label="Subject for this focus session"' + (locked ? ' disabled' : '') + '>' + subjectOptions + '</select>' +
          '</div>' +
        '</div>' +
        timerFaceMarkup() +
        '<div class="timer-controls">' +
          '<button type="button" class="btn btn-primary timer-toggle" data-action="timer-toggle">' + toggleLabel + '</button>' +
          '<button type="button" class="icon-btn timer-reset" data-action="timer-reset" aria-label="Reset timer" title="Reset timer"' + (timer.status === 'idle' ? ' disabled' : '') + '>' + icon('reset', 17) + '</button>' +
        '</div>' +
      '</article>';
    mount.innerHTML = html;
    updateTimerNavState();
  }

  function updateTimerDom() {
    var display = byId('timerDisplay');
    var ring = byId('timerRing');
    if (display) display.textContent = formatTimerClock(timer.remainingMs);
    if (ring) ring.setAttribute('stroke-dashoffset', String(timerRingOffset()));
  }

  function focusTimerSelector(selector) {
    var element = document.querySelector('#timerMount ' + selector);
    if (element) element.focus({ preventScroll: true });
  }

  function finishTimer() {
    stopTimerInterval();
    timer.status = 'finished';
    timer.endAt = null;
    timer.remainingMs = 0;
    timer.confidence = 3;
    renderTimer();
    initAudio();
    playTimerChime();
    showToast(
      currentRoute === 'sprint'
        ? 'Focus session complete — log your ' + timer.selectedMinutes + ' min of ' + timer.subject + ' below.'
        : 'Focus session complete — open Sprint to log your ' + timer.selectedMinutes + ' min of ' + timer.subject + '.',
      { duration: 6500 }
    );
  }

  function syncTimer() {
    if (timer.status !== 'running') {
      updateTimerDom();
      return;
    }
    var remaining = timer.endAt ? timer.endAt - Date.now() : 0;
    if (remaining <= 0) {
      finishTimer();
      return;
    }
    timer.remainingMs = remaining;
    updateTimerDom();
  }

  function scrollToTimerCard() {
    var switched = navigateTo('sprint', { scroll: false });
    var card = document.querySelector('#timerMount .timer-card');
    if (card && typeof card.scrollIntoView === 'function') {
      card.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
    }
    if (switched) {
      var target = document.querySelector('#timerMount [data-action="timer-toggle"]') || document.querySelector('#timerMount [data-action="timer-log"]');
      if (target) target.focus({ preventScroll: true });
    }
  }

  function handleTimerToggle() {
    if (timer.status === 'finished') return;
    if (timer.status === 'idle') {
      ensureTimerSubject();
      timer.remainingMs = timer.selectedMinutes * 60000;
      timer.endAt = Date.now() + timer.remainingMs;
      timer.status = 'running';
      initAudio();
      startTimerInterval();
      renderTimer();
      focusTimerSelector('[data-action="timer-toggle"]');
      return;
    }
    if (timer.status === 'running') {
      var remaining = timer.endAt ? timer.endAt - Date.now() : 0;
      if (remaining <= 0) {
        finishTimer();
        return;
      }
      timer.remainingMs = remaining;
      timer.status = 'paused';
      timer.endAt = null;
      stopTimerInterval();
      renderTimer();
      focusTimerSelector('[data-action="timer-toggle"]');
      return;
    }
    if (timer.status === 'paused') {
      timer.endAt = Date.now() + timer.remainingMs;
      timer.status = 'running';
      initAudio();
      startTimerInterval();
      renderTimer();
      focusTimerSelector('[data-action="timer-toggle"]');
    }
  }

  function handleTimerPreset(minutes) {
    if (timer.status !== 'idle') return;
    var next = Number(minutes);
    if (timer.presets.indexOf(next) === -1) return;
    timer.selectedMinutes = next;
    timer.remainingMs = next * 60000;
    renderTimer();
    focusTimerSelector('[data-action="timer-preset"][data-minutes="' + next + '"]');
  }

  function handleTimerSubjectChange(value) {
    if (timer.status !== 'idle') return;
    var next = L.canonicalSubject(value);
    if (next) timer.subject = next;
  }

  function handleTimerConfidence(score) {
    if (timer.status !== 'finished') return;
    var next = Number(score);
    if (!Number.isInteger(next) || next < 1 || next > 5) return;
    timer.confidence = next;
    renderTimer();
    focusTimerSelector('[data-action="timer-confidence"][data-score="' + next + '"]');
  }

  function handleTimerReset() {
    stopTimerInterval();
    timer.status = 'idle';
    timer.endAt = null;
    timer.remainingMs = timer.selectedMinutes * 60000;
    timer.confidence = 3;
    renderTimer();
    focusTimerSelector('[data-action="timer-toggle"]');
  }

  function handleTimerLog() {
    if (timer.status !== 'finished') return;
    checkDayRollover();
    var today = currentToday();
    var score = Number(timer.confidence);
    if (!Number.isInteger(score) || score < 1 || score > 5) score = 3;
    var validation = L.validateSessionInput({
      date: today,
      subject: timer.subject,
      minutes: timer.selectedMinutes,
      confidence: score
    }, { todayKey: today, existingSessions: state.sessions });

    if (!validation.valid) {
      var message = validation.errors.minutes || validation.errors.subject || validation.errors.confidence || 'Could not log this focus session. Check the timer details.';
      showToast(message, { duration: 5200 });
      return;
    }

    var beforeWeek = L.getWeekStats(state.sessions, todayKey, state.settings.weeklyGoalHours);
    var nowIso = new Date().toISOString();
    var value = validation.value;
    state.sessions.push({
      id: S.createId(),
      date: value.date,
      subject: value.subject,
      minutes: value.minutes,
      confidence: value.confidence,
      createdAt: nowIso,
      updatedAt: nowIso
    });
    sortSessions();
    markAsUserData();
    var saved = persist();
    var afterWeek = L.getWeekStats(state.sessions, todayKey, state.settings.weeklyGoalHours);

    stopTimerInterval();
    timer.status = 'idle';
    timer.endAt = null;
    timer.confidence = 3;
    timer.remainingMs = timer.selectedMinutes * 60000;
    renderAll();

    var toggle = document.querySelector('#timerMount [data-action="timer-toggle"]');
    if (toggle) toggle.focus({ preventScroll: true });

    if (!saved) {
      showToast('Session logged for this tab only — browser storage is unavailable.');
      return;
    }
    if (!beforeWeek.goalMet && afterWeek.goalMet) {
      launchConfetti();
      showToast('Weekly goal hit — ' + afterWeek.totalLabel + ' logged!', { duration: 5400 });
    } else {
      showToast('Logged ' + L.formatDuration(value.minutes) + ' of ' + value.subject + ' from your focus timer.');
    }
  }

  function nearestPreset(minutes) {
    var best = timer.presets[0];
    var bestDiff = Infinity;
    timer.presets.forEach(function (preset) {
      var diff = Math.abs(preset - Number(minutes));
      if (diff < bestDiff || (diff === bestDiff && preset < best)) {
        best = preset;
        bestDiff = diff;
      }
    });
    return best;
  }

  function handleStartTimerFromFocus() {
    checkDayRollover();
    if (timer.status === 'running' || timer.status === 'paused') {
      showToast('A focus timer is already in progress — finish or reset it first.');
      scrollToTimerCard();
      return;
    }
    if (timer.status === 'finished') {
      showToast('Log or reset your completed timer before starting another one.');
      scrollToTimerCard();
      return;
    }

    var focus = L.getTodayFocus(state.sessions, currentToday(), state.settings.weeklyGoalHours);
    if (!focus || focus.empty || !focus.subject) {
      openSessionDialog({ mode: 'add' });
      return;
    }
    timer.subject = L.canonicalSubject(focus.subject);
    timer.selectedMinutes = nearestPreset(focus.suggestedMinutes);
    timer.remainingMs = timer.selectedMinutes * 60000;
    timer.endAt = Date.now() + timer.remainingMs;
    timer.status = 'running';
    initAudio();
    startTimerInterval();
    renderTimer();
    scrollToTimerCard();
    focusTimerSelector('[data-action="timer-toggle"]');
    showToast('Focus timer started: ' + timer.selectedMinutes + ' min of ' + timer.subject + '.');
  }

  /* ------------------------------------------------------------------ */
  /* Day rollover, events, and boot                                      */
  /* ------------------------------------------------------------------ */

  function checkDayRollover() {
    var next = currentToday();
    if (next === todayKey) return false;
    var old = todayKey;
    var last7WasActive = filters.from === L.addDays(old, -6) && filters.to === old;
    todayKey = next;
    if (last7WasActive) {
      filters.from = L.addDays(next, -6);
      filters.to = next;
      var fromEl = byId('filterFrom');
      var toEl = byId('filterTo');
      if (fromEl) fromEl.value = filters.from;
      if (toEl) toEl.value = filters.to;
    }
    renderAll();
    return true;
  }

  function handleDocumentClick(event) {
    if (!event.target || typeof event.target.closest !== 'function') return;
    var trigger = event.target.closest('[data-action]');
    if (!trigger) return;
    var action = trigger.dataset.action;
    if (action === 'add') {
      openSessionDialog({ mode: 'add' });
    } else if (action === 'data') {
      openDataDialog();
    } else if (action === 'edit-goal') {
      openGoalDialog();
    } else if (action === 'edit-exam') {
      openExamDialog();
    } else if (action === 'log-subject') {
      openSessionDialog({ mode: 'add', subject: trigger.dataset.subject, date: currentToday() });
    } else if (action === 'log-focus') {
      openSessionDialog({ mode: 'add', subject: trigger.dataset.subject, minutes: Number(trigger.dataset.minutes), date: currentToday() });
    } else if (action === 'start-timer') {
      handleStartTimerFromFocus();
    } else if (action === 'edit-session') {
      openSessionDialog({ mode: 'edit', id: trigger.dataset.id });
    } else if (action === 'delete-session') {
      requestDeleteSession(trigger.dataset.id);
    } else if (action === 'clear-filters') {
      resetFilters(true);
      renderHistory();
    } else if (action === 'timer-toggle') {
      handleTimerToggle();
    } else if (action === 'timer-reset') {
      handleTimerReset();
    } else if (action === 'timer-preset') {
      handleTimerPreset(trigger.dataset.minutes);
    } else if (action === 'timer-confidence') {
      handleTimerConfidence(trigger.dataset.score);
    } else if (action === 'timer-log') {
      handleTimerLog();
    }
  }

  function bindEvents() {
    document.addEventListener('click', handleDocumentClick);
    byId('dataBtn').addEventListener('click', openDataDialog);

    var fullscreenBtn = byId('fullscreenBtn');
    if (fullscreenBtn) fullscreenBtn.addEventListener('click', toggleFullscreen);
    document.addEventListener('fullscreenchange', updateFullscreenButton);
    document.addEventListener('webkitfullscreenchange', updateFullscreenButton);

    // History filters
    var filterSearch = byId('filterSearch');
    var filterSubject = byId('filterSubject');
    var filterFrom = byId('filterFrom');
    var filterTo = byId('filterTo');

    filterSearch.addEventListener('input', function () {
      filters.query = filterSearch.value;
      renderHistory();
    });
    filterSubject.addEventListener('change', function () {
      filters.subject = filterSubject.value || 'all';
      renderHistory();
    });
    function handleDateFilter() {
      filters.from = filterFrom.value;
      filters.to = filterTo.value;
      renderHistory();
    }
    filterFrom.addEventListener('input', handleDateFilter);
    filterFrom.addEventListener('change', handleDateFilter);
    filterTo.addEventListener('input', handleDateFilter);
    filterTo.addEventListener('change', handleDateFilter);

    byId('last7Btn').addEventListener('click', function () {
      checkDayRollover();
      var start = L.addDays(todayKey, -6);
      var end = todayKey;
      if (filters.from === start && filters.to === end) {
        filters.from = '';
        filters.to = '';
      } else {
        filters.from = start;
        filters.to = end;
      }
      filterFrom.value = filters.from;
      filterTo.value = filters.to;
      renderHistory();
    });
    byId('clearFiltersBtn').addEventListener('click', function () {
      resetFilters(true);
      renderHistory();
      filterSearch.focus({ preventScroll: true });
    });

    // Session form
    var sessionForm = byId('sessionForm');
    sessionForm.addEventListener('submit', submitSessionForm);
    function handleSessionFieldChange(event) {
      var field = event.target && event.target.dataset ? event.target.dataset.field : '';
      if (!field) return;
      clearFormFieldError(sessionForm, field);
      if (field === 'date' || field === 'minutes' || field === 'subject') updateSessionChips();
    }
    sessionForm.addEventListener('input', handleSessionFieldChange);
    sessionForm.addEventListener('change', handleSessionFieldChange);
    sessionForm.addEventListener('click', function (event) {
      if (!event.target || typeof event.target.closest !== 'function') return;
      var chip = event.target.closest('button');
      if (!chip || !sessionForm.contains(chip)) return;
      if (chip.dataset.dateOffset !== undefined) {
        byId('sessionDate').value = L.addDays(currentToday(), -Number(chip.dataset.dateOffset));
        clearFormFieldError(sessionForm, 'date');
        updateSessionChips();
      } else if (chip.dataset.minutes !== undefined) {
        byId('sessionMinutes').value = chip.dataset.minutes;
        clearFormFieldError(sessionForm, 'minutes');
        updateSessionChips();
      } else if (chip.dataset.subjectPreset !== undefined) {
        byId('sessionSubject').value = chip.dataset.subjectPreset;
        clearFormFieldError(sessionForm, 'subject');
        updateSessionChips();
      }
    });

    // Goal form
    var goalForm = byId('goalForm');
    var goalHours = byId('goalHours');
    goalHours.addEventListener('input', function () {
      clearFormFieldError(goalForm, 'hours');
      updateGoalChips();
    });
    goalForm.addEventListener('submit', submitGoalForm);
    goalForm.addEventListener('click', function (event) {
      if (!event.target || typeof event.target.closest !== 'function') return;
      var chip = event.target.closest('[data-goal]');
      if (!chip) return;
      goalHours.value = chip.dataset.goal;
      clearFormFieldError(goalForm, 'hours');
      updateGoalChips();
    });

    // Exam form
    var examForm = byId('examForm');
    examForm.addEventListener('submit', submitExamForm);
    examForm.addEventListener('input', function (event) {
      var field = event.target && event.target.dataset ? event.target.dataset.field : '';
      if (field) clearFormFieldError(examForm, field);
    });
    examForm.addEventListener('change', function (event) {
      var field = event.target && event.target.dataset ? event.target.dataset.field : '';
      if (field) clearFormFieldError(examForm, field);
    });
    byId('removeExamBtn').addEventListener('click', removeExam);

    // Timer subject
    var timerMount = byId('timerMount');
    timerMount.addEventListener('change', function (event) {
      if (event.target && event.target.id === 'timerSubject') {
        handleTimerSubjectChange(event.target.value);
      }
    });

    // Data dialog actions
    byId('exportDataBtn').addEventListener('click', handleExportData);
    byId('loadSampleBtn').addEventListener('click', handleLoadSample);
    byId('clearDataBtn').addEventListener('click', handleClearData);

    // Return-to-tab and day-boundary checks
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) return;
      checkDayRollover();
      if (timer.status === 'running') syncTimer();
    });
    window.addEventListener('focus', function () {
      checkDayRollover();
      if (timer.status === 'running') syncTimer();
    });
    window.setInterval(checkDayRollover, 30000);
  }

  function boot() {
    renderSubjectChips();
    try {
      storage = window.localStorage;
    } catch (error) {
      storage = null;
    }
    todayKey = currentToday();
    var loaded = S.loadState(storage, todayKey, new Date());
    state = loaded.state;
    storageOk = Boolean(storage);
    storageNoticeText = loaded.warning || '';

    if (loaded.isFirstRun) {
      if (storage) {
        var initialSave = S.saveState(storage, state);
        if (!initialSave.ok) {
          storageOk = false;
          storageNoticeText = BLOCKED_STORAGE_MESSAGE;
        }
      } else {
        storageOk = false;
        if (!storageNoticeText) storageNoticeText = BLOCKED_STORAGE_MESSAGE;
      }
    }

    if (storageNoticeText) showStorageNotice(storageNoticeText);
    setupDialogs();
    bindEvents();
    updateFullscreenButton();
    syncFilterInputs();
    renderAll();
    initRouting();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
