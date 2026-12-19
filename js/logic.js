/*
 * StudySprint — pure logic engine
 * No DOM, no storage, no dependencies. Everything here is unit-tested in tests/logic.test.js.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.StudyLogic = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const WEEK_DAYS = 7;
  const NEGLECT_DAYS = 3;
  const LOW_CONFIDENCE = 2.5;
  const MINUTES_MIN = 1;
  const MINUTES_MAX = 1440;
  const CONFIDENCE_MIN = 1;
  const CONFIDENCE_MAX = 5;
  const GOAL_MIN_HOURS = 0.5;
  const GOAL_MAX_HOURS = 168;
  const MAX_LOOKBACK_DAYS = 365;
  const SUBJECT_MAX_LENGTH = 40;
  const SCIENCE_KEY = 'science';
  const SCIENCE_ALERT_MESSAGE = 'You haven’t studied Science for 3 days. Time to revise it!';

  const SUBJECT_PRESETS = [
    'Maths',
    'Science',
    'English',
    'Computer Science',
    'Physics',
    'Chemistry',
    'Biology',
    'History',
    'Geography',
    'Economics',
    'Hindi',
    'Social Science'
  ];

  const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const WEEKDAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS_LONG = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  /* ------------------------------------------------------------------ */
  /* Dates — treated as local calendar keys (YYYY-MM-DD), never UTC ISO. */
  /* ------------------------------------------------------------------ */

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function isDateKey(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parts = value.split('-').map(Number);
    const year = parts[0];
    const month = parts[1];
    const day = parts[2];
    if (year < 1000 || month < 1 || month > 12 || day < 1 || day > 31) return false;
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }

  function dateKeyToUtc(key) {
    const parts = key.split('-').map(Number);
    return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  }

  /** Convert a Date to the local calendar key. */
  function toDateKey(date) {
    const d = date instanceof Date ? date : new Date(date);
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }

  function getTodayKey(now) {
    return toDateKey(now instanceof Date ? now : new Date());
  }

  function addDays(key, delta) {
    if (!isDateKey(key)) throw new Error('Invalid date key: ' + key);
    const date = dateKeyToUtc(key);
    date.setUTCDate(date.getUTCDate() + Number(delta || 0));
    return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
  }

  /** Whole calendar days from `fromKey` to `toKey` (positive when toKey is later). */
  function diffDays(fromKey, toKey) {
    if (!isDateKey(fromKey) || !isDateKey(toKey)) throw new Error('Invalid date key');
    return Math.round((dateKeyToUtc(toKey).getTime() - dateKeyToUtc(fromKey).getTime()) / 86400000);
  }

  function weekdayIndex(key) {
    return dateKeyToUtc(key).getUTCDay();
  }

  function formatLongDate(key) {
    const d = dateKeyToUtc(key);
    return `${WEEKDAYS_LONG[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS_LONG[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  }

  function formatShortDate(key) {
    const d = dateKeyToUtc(key);
    return `${d.getUTCDate()} ${MONTHS_SHORT[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  }

  /** Friendly primary/secondary label for history rows. */
  function getDateLabel(dateKey, todayKey) {
    const delta = diffDays(dateKey, todayKey);
    const date = dateKeyToUtc(dateKey);
    const today = dateKeyToUtc(todayKey);
    const weekday = WEEKDAYS_SHORT[date.getUTCDay()];
    const weekdayLong = WEEKDAYS_LONG[date.getUTCDay()];
    const day = date.getUTCDate();
    const monthShort = MONTHS_SHORT[date.getUTCMonth()];
    const monthLong = MONTHS_LONG[date.getUTCMonth()];
    const year = date.getUTCFullYear();
    const sameYear = year === today.getUTCFullYear();
    if (delta === 0) {
      return {
        primary: 'Today',
        secondary: `${weekday}, ${day} ${monthShort} ${year}`,
        full: `Today, ${weekdayLong} ${day} ${monthLong} ${year}`
      };
    }
    if (delta === 1) {
      return {
        primary: 'Yesterday',
        secondary: `${weekday}, ${day} ${monthShort} ${year}`,
        full: `Yesterday, ${weekdayLong} ${day} ${monthLong} ${year}`
      };
    }
    return {
      primary: sameYear ? `${day} ${monthShort}` : `${day} ${monthShort} ${year}`,
      secondary: sameYear ? `${weekday} · ${year}` : weekday,
      full: `${weekdayLong} ${day} ${monthLong} ${year}`
    };
  }

  /* ------------------------------------------------------------------ */
  /* Subjects                                                            */
  /* ------------------------------------------------------------------ */

  function subjectKey(subject) {
    return String(subject == null ? '' : subject).trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function canonicalSubject(raw) {
    const cleaned = String(raw == null ? '' : raw).trim().replace(/\s+/g, ' ');
    if (!cleaned) return '';
    const match = SUBJECT_PRESETS.find((preset) => preset.toLowerCase() === cleaned.toLowerCase());
    return match || cleaned;
  }

  /* ------------------------------------------------------------------ */
  /* Formatting                                                          */
  /* ------------------------------------------------------------------ */

  function formatDuration(totalMinutes) {
    const minutes = Math.max(0, Math.round(Number(totalMinutes) || 0));
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return rest === 0 ? `${hours} hr` : `${hours} hr ${rest} min`;
  }

  /** Compact label for big numbers: "3h 00m", "45m". */
  function formatCompact(totalMinutes) {
    const minutes = Math.max(0, Math.round(Number(totalMinutes) || 0));
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return `${hours}h ${pad2(rest)}m`;
  }

  function formatGoalHours(hours) {
    const num = Number(hours);
    const clean = Number.isInteger(num) ? String(num) : String(Number(num.toFixed(2)));
    return `${clean}h`;
  }

  function formatGapPhrase(totalMinutes) {
    const minutes = Math.max(0, Math.round(Number(totalMinutes) || 0));
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    const parts = [];
    if (hours > 0) parts.push(`${hours} ${hours === 1 ? 'hour' : 'hours'}`);
    if (rest > 0) parts.push(`${rest} ${rest === 1 ? 'minute' : 'minutes'}`);
    return parts.join(' ') || '0 minutes';
  }

  function formatFocusMinutes(minutes) {
    const n = Math.max(0, Math.round(Number(minutes) || 0));
    return `${n} ${n === 1 ? 'minute' : 'minutes'}`;
  }

  /* ------------------------------------------------------------------ */
  /* Validation                                                          */
  /* ------------------------------------------------------------------ */

  function validateSessionInput(input, options) {
    const opts = options || {};
    const todayKey = opts.todayKey || getTodayKey();
    const existing = Array.isArray(opts.existingSessions) ? opts.existingSessions : [];
    const editingId = opts.editingId || null;
    const data = input || {};
    const errors = {};

    const rawDate = data.date == null ? '' : String(data.date).trim();
    if (!rawDate) {
      errors.date = 'Pick a study date.';
    } else if (!isDateKey(rawDate)) {
      errors.date = 'Enter a real calendar date.';
    } else if (rawDate > todayKey) {
      errors.date = 'Study date can’t be in the future.';
    } else if (rawDate < addDays(todayKey, -MAX_LOOKBACK_DAYS)) {
      errors.date = 'Pick a date within the last year.';
    }

    const rawSubject = data.subject == null ? '' : String(data.subject).trim().replace(/\s+/g, ' ');
    if (!rawSubject) {
      errors.subject = 'Add the subject you studied.';
    } else if (rawSubject.length > SUBJECT_MAX_LENGTH) {
      errors.subject = `Keep the subject under ${SUBJECT_MAX_LENGTH} characters.`;
    }

    const rawMinutes = data.minutes == null ? '' : String(data.minutes).trim();
    let minutes = NaN;
    if (!rawMinutes) {
      errors.minutes = 'Add how many minutes you studied.';
    } else {
      minutes = Number(rawMinutes);
      if (!Number.isFinite(minutes)) {
        errors.minutes = 'Minutes must be a number.';
      } else if (!Number.isInteger(minutes)) {
        errors.minutes = 'Use whole minutes only.';
      } else if (minutes < MINUTES_MIN || minutes > MINUTES_MAX) {
        errors.minutes = 'Enter between 1 and 1,440 minutes.';
      } else if (!errors.date) {
        const minutesElsewhere = existing
          .filter((session) => session && session.date === rawDate && session.id !== editingId)
          .reduce((sum, session) => sum + (Number(session.minutes) || 0), 0);
        if (minutesElsewhere + minutes > MINUTES_MAX) {
          errors.minutes = `That would make ${formatDuration(minutesElsewhere + minutes)} in one day. Keep each day to 24 hours or less.`;
        }
      }
    }

    const rawConfidence = data.confidence == null ? '' : String(data.confidence).trim();
    const confidence = Number(rawConfidence);
    if (!rawConfidence) {
      errors.confidence = 'Rate your confidence from 1 to 5.';
    } else if (!Number.isInteger(confidence) || confidence < CONFIDENCE_MIN || confidence > CONFIDENCE_MAX) {
      errors.confidence = 'Confidence must be a whole number from 1 to 5.';
    }

    const valid = Object.keys(errors).length === 0;
    return {
      valid,
      errors,
      value: valid
        ? { date: rawDate, subject: canonicalSubject(rawSubject), minutes, confidence }
        : null
    };
  }

  function validateGoalInput(rawValue) {
    const text = rawValue == null ? '' : String(rawValue).trim();
    if (!text) return { valid: false, value: null, error: 'Enter a weekly goal in hours.' };
    const hours = Number(text);
    if (!Number.isFinite(hours)) {
      return { valid: false, value: null, error: 'Weekly goal must be a number.' };
    }
    if (hours < GOAL_MIN_HOURS || hours > GOAL_MAX_HOURS) {
      return {
        valid: false,
        value: null,
        error: `Set a goal between ${GOAL_MIN_HOURS} and ${GOAL_MAX_HOURS} hours a week.`
      };
    }
    return { valid: true, value: Math.round(hours * 100) / 100, error: null };
  }

  function validateExamInput(input, options) {
    const opts = options || {};
    const todayKey = opts.todayKey || getTodayKey();
    const data = input || {};
    const errors = {};

    const rawName = data.name == null ? '' : String(data.name).trim().replace(/\s+/g, ' ');
    if (!rawName) {
      errors.name = 'Give the exam a name.';
    } else if (rawName.length > SUBJECT_MAX_LENGTH) {
      errors.name = `Keep the exam name under ${SUBJECT_MAX_LENGTH} characters.`;
    }

    const rawDate = data.date == null ? '' : String(data.date).trim();
    if (!rawDate) {
      errors.date = 'Pick the exam date.';
    } else if (!isDateKey(rawDate)) {
      errors.date = 'Enter a real calendar date.';
    } else if (rawDate < todayKey) {
      errors.date = 'Exam date can’t be in the past.';
    }

    const valid = Object.keys(errors).length === 0;
    return {
      valid,
      errors,
      value: valid ? { name: rawName, date: rawDate } : null
    };
  }

  /* ------------------------------------------------------------------ */
  /* Weekly window & stats                                               */
  /* ------------------------------------------------------------------ */

  function getWindow(todayKey) {
    if (!isDateKey(todayKey)) throw new Error('Invalid todayKey');
    return { start: addDays(todayKey, -(WEEK_DAYS - 1)), end: todayKey };
  }

  /** Rolling 7-day window: today plus the previous 6 days. */
  function isInWeekWindow(dateKey, todayKey) {
    if (!isDateKey(dateKey) || !isDateKey(todayKey)) return false;
    const delta = diffDays(dateKey, todayKey);
    return delta >= 0 && delta <= WEEK_DAYS - 1;
  }

  function getWeekStats(sessions, todayKey, weeklyGoalHours) {
    if (!isDateKey(todayKey)) throw new Error('Invalid todayKey');
    const safe = Array.isArray(sessions) ? sessions : [];
    const inWindow = safe.filter((session) => session && isInWeekWindow(session.date, todayKey));
    const totalMinutes = inWindow.reduce((sum, session) => sum + (Number(session.minutes) || 0), 0);
    const goalMinutes = Math.max(0, Math.round((Number(weeklyGoalHours) || 0) * 60));
    const remainingMinutes = Math.max(0, goalMinutes - totalMinutes);
    const goalMet = goalMinutes > 0 && totalMinutes >= goalMinutes;
    const ratio = goalMinutes > 0 ? totalMinutes / goalMinutes : 0;
    const percent = goalMet ? 100 : Math.min(99, Math.floor(ratio * 100));
    const window = getWindow(todayKey);
    return {
      window,
      totalMinutes,
      goalMinutes,
      remainingMinutes,
      goalMet,
      rawPercent: Math.round(ratio * 1000) / 10,
      percent,
      totalLabel: formatCompact(totalMinutes),
      goalLabel: formatGoalHours(weeklyGoalHours),
      totalSentence: formatDuration(totalMinutes),
      remainingSentence: formatDuration(remainingMinutes),
      sessionsInWindow: inWindow.length
    };
  }

  function getShortfallMessage(remainingMinutes) {
    return `You’re ${formatGapPhrase(remainingMinutes)} short of this week’s target.`;
  }

  /* ------------------------------------------------------------------ */
  /* Subject statistics, weakest subject, chart, radar                   */
  /* ------------------------------------------------------------------ */

  function compareSessionsNewest(a, b) {
    const dateCmp = String(b.date || '').localeCompare(String(a.date || ''));
    if (dateCmp !== 0) return dateCmp;
    const createdCmp = String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    if (createdCmp !== 0) return createdCmp;
    return String(b.id || '').localeCompare(String(a.id || ''));
  }

  function bySubjectName(a, b) {
    return a.subject.localeCompare(b.subject, 'en', { sensitivity: 'base' });
  }

  /** Per-subject aggregates over all sessions (confidence is all-time). */
  function getSubjectStats(sessions, todayKey) {
    const today = todayKey || getTodayKey();
    const groups = new Map();
    const safe = Array.isArray(sessions) ? sessions : [];

    safe.forEach((session) => {
      if (!session) return;
      const key = subjectKey(session.subject);
      if (!key) return;
      const minutes = Number(session.minutes) || 0;
      const confidence = Number(session.confidence) || 0;
      const date = isDateKey(session.date) ? session.date : '';
      const createdAt = String(session.createdAt || '');
      let entry = groups.get(key);
      if (!entry) {
        entry = {
          key,
          subject: canonicalSubject(session.subject),
          sessionCount: 0,
          totalMinutes: 0,
          minutesLast7: 0,
          confidenceSum: 0,
          lowestConfidence: null,
          lastDate: null,
          lastCreatedAt: ''
        };
        groups.set(key, entry);
      }
      entry.sessionCount += 1;
      entry.totalMinutes += minutes;
      entry.confidenceSum += confidence;
      entry.lowestConfidence = entry.lowestConfidence === null ? confidence : Math.min(entry.lowestConfidence, confidence);
      if (date && (entry.lastDate === null || date > entry.lastDate || (date === entry.lastDate && createdAt >= entry.lastCreatedAt))) {
        entry.lastDate = date;
        entry.lastCreatedAt = createdAt;
        entry.subject = canonicalSubject(session.subject);
      }
      if (isInWeekWindow(date, today)) entry.minutesLast7 += minutes;
    });

    return Array.from(groups.values())
      .map((entry) => ({
        key: entry.key,
        subject: entry.subject,
        sessionCount: entry.sessionCount,
        totalMinutes: entry.totalMinutes,
        minutesLast7: entry.minutesLast7,
        avgConfidence: entry.confidenceSum / entry.sessionCount,
        lowestConfidence: entry.lowestConfidence,
        lastDate: entry.lastDate,
        daysSince: entry.lastDate ? diffDays(entry.lastDate, today) : null
      }))
      .sort(bySubjectName);
  }

  /**
   * Weakest subject = lowest average confidence across all its sessions.
   * Ties: fewer minutes in the last 7 days, fewer total minutes, then name.
   */
  function getWeakestSubject(sessions, todayKey) {
    const stats = getSubjectStats(sessions, todayKey);
    if (!stats.length) return null;
    const sorted = stats.slice().sort((a, b) => {
      if (a.avgConfidence !== b.avgConfidence) return a.avgConfidence - b.avgConfidence;
      if (a.minutesLast7 !== b.minutesLast7) return a.minutesLast7 - b.minutesLast7;
      if (a.totalMinutes !== b.totalMinutes) return a.totalMinutes - b.totalMinutes;
      return bySubjectName(a, b);
    });
    return sorted[0];
  }

  /** Study time per subject in the rolling 7-day window. */
  function getSubjectBreakdown(sessions, todayKey) {
    const stats = getSubjectStats(sessions, todayKey);
    const inWindow = stats.filter((entry) => entry.minutesLast7 > 0);
    const total = inWindow.reduce((sum, entry) => sum + entry.minutesLast7, 0);
    return inWindow
      .map((entry) => ({
        key: entry.key,
        subject: entry.subject,
        minutes: entry.minutesLast7,
        sessionCount: entry.sessionCount,
        share: total > 0 ? Math.round((entry.minutesLast7 / total) * 100) : 0
      }))
      .sort((a, b) => b.minutes - a.minutes || bySubjectName(a, b));
  }

  /**
   * Revision radar: quiet subjects (3+ days) and low-confidence subjects.
   * Science is always considered so the radar stays consistent with the smart alert.
   */
  function getRevisionRadar(sessions, todayKey) {
    const safe = Array.isArray(sessions) ? sessions : [];
    if (!safe.length) return [];
    const stats = getSubjectStats(safe, todayKey);
    if (!stats.some((entry) => entry.key === SCIENCE_KEY)) {
      stats.push({
        key: SCIENCE_KEY,
        subject: 'Science',
        sessionCount: 0,
        totalMinutes: 0,
        minutesLast7: 0,
        avgConfidence: null,
        lowestConfidence: null,
        lastDate: null,
        daysSince: null
      });
    }
    return stats
      .filter((entry) => {
        if (entry.sessionCount === 0) return true;
        const quiet = entry.daysSince === null || entry.daysSince >= NEGLECT_DAYS;
        const low = entry.avgConfidence !== null && entry.avgConfidence < LOW_CONFIDENCE;
        return quiet || low;
      })
      .map((entry) => {
        const quietScore = entry.daysSince === null ? 10 : Math.min(entry.daysSince, 14);
        const confidenceScore = entry.avgConfidence === null ? 5 : 5 - entry.avgConfidence;
        return Object.assign({}, entry, { score: quietScore * 1.5 + confidenceScore * 2 });
      })
      .sort((a, b) => b.score - a.score || bySubjectName(a, b))
      .slice(0, 4);
  }

  /* ------------------------------------------------------------------ */
  /* Science alert, smart alerts, Today's Focus                          */
  /* ------------------------------------------------------------------ */

  function getScienceStatus(sessions, todayKey) {
    const safe = Array.isArray(sessions) ? sessions : [];
    const scienceSessions = safe
      .filter((session) => session && subjectKey(session.subject) === SCIENCE_KEY && isDateKey(session.date) && session.date <= todayKey)
      .sort(compareSessionsNewest);
    const latest = scienceSessions[0] || null;
    const lastDate = latest ? latest.date : null;
    const daysSince = lastDate ? diffDays(lastDate, todayKey) : null;
    const active = lastDate === null || daysSince >= NEGLECT_DAYS;

    let message;
    let supporting;
    if (active) {
      message = SCIENCE_ALERT_MESSAGE;
      supporting = daysSince === null
        ? 'No Science session logged yet — one session clears this.'
        : `Last Science session was ${daysSince} ${daysSince === 1 ? 'day' : 'days'} ago — one session clears this.`;
    } else if (daysSince === 0) {
      message = 'Science is fresh — you studied it today. Keep it up!';
      supporting = 'Today’s Science session is already logged.';
    } else if (daysSince === 1) {
      message = 'Science is fresh — last studied yesterday. Momentum looks good.';
      supporting = 'Last Science session was yesterday.';
    } else {
      message = 'Science is fresh — last studied 2 days ago. Keep it close.';
      supporting = 'Last Science session was 2 days ago.';
    }

    return { active, daysSince, lastDate, message, supporting };
  }

  function getSmartAlerts(sessions, todayKey, weeklyGoalHours) {
    const week = getWeekStats(sessions, todayKey, weeklyGoalHours);
    const science = getScienceStatus(sessions, todayKey);
    const weakest = getWeakestSubject(sessions, todayKey);
    const alerts = [];

    alerts.push({
      id: 'science',
      tone: science.active ? 'urgent' : 'good',
      title: science.message,
      body: science.supporting,
      action: science.active ? { type: 'log', subject: 'Science', label: 'Log Science' } : null
    });

    if (week.goalMet) {
      const extra = week.totalMinutes - week.goalMinutes;
      alerts.push({
        id: 'goal',
        tone: 'good',
        title: extra > 0 ? 'Weekly target hit — and then some!' : 'Weekly target hit. Nice work!',
        body: `You’ve logged ${formatDuration(week.totalMinutes)} against your ${formatGoalHours(weeklyGoalHours)} goal${extra > 0 ? ` (${formatDuration(extra)} extra)` : ''}.`,
        action: null
      });
    } else {
      alerts.push({
        id: 'goal',
        tone: 'caution',
        title: getShortfallMessage(week.remainingMinutes),
        body: `${formatDuration(week.totalMinutes)} logged so far · ${formatDuration(week.remainingMinutes)} to go.`,
        action: null
      });
    }

    if (weakest) {
      const avg = weakest.avgConfidence;
      let title;
      if (avg >= 4) {
        title = `Confidence is strong — ${weakest.subject} is your lowest at ${avg.toFixed(1)}/5.`;
      } else {
        title = `${weakest.subject} is your lowest-confidence subject at ${avg.toFixed(1)}/5.`;
      }
      alerts.push({
        id: 'confidence',
        tone: 'info',
        title,
        body: `Across ${weakest.sessionCount} ${weakest.sessionCount === 1 ? 'session' : 'sessions'} · lowest rating ${weakest.lowestConfidence}/5.`,
        action: { type: 'log', subject: weakest.subject, label: `Log ${weakest.subject}` }
      });
    } else {
      alerts.push({
        id: 'confidence',
        tone: 'info',
        title: 'No confidence signals yet.',
        body: 'Log a session with a 1–5 confidence rating to reveal your weakest subject.',
        action: null
      });
    }

    return { alerts, week, science, weakest };
  }

  function getTodayFocus(sessions, todayKey, weeklyGoalHours) {
    const safe = Array.isArray(sessions) ? sessions : [];
    const week = getWeekStats(safe, todayKey, weeklyGoalHours);
    const weakest = getWeakestSubject(safe, todayKey);

    if (!weakest) {
      return {
        empty: true,
        subject: null,
        subjectKey: null,
        suggestedMinutes: 0,
        title: 'Your first focus starts with one log.',
        paceText: 'Add a session and StudySprint will point you to the subject that needs you most.',
        reasons: [],
        goalMet: week.goalMet
      };
    }

    const subject = weakest.subject;
    const avg = weakest.avgConfidence;
    const daysSince = weakest.daysSince;
    let suggestedMinutes;
    let paceText;
    let title;

    if (week.remainingMinutes > 0) {
      const rawPace = week.remainingMinutes / WEEK_DAYS;
      suggestedMinutes = Math.max(15, Math.ceil(rawPace / 5) * 5);
      if (suggestedMinutes > 180) {
        suggestedMinutes = 180;
        paceText = `Your gap needs about ${Math.ceil(rawPace)} minutes a day. Start with 180 today — and consider a weekly goal you can sustain.`;
      } else {
        paceText = `That’s about ${suggestedMinutes} minutes a day for the next 7 days to close your ${formatGapPhrase(week.remainingMinutes)} gap.`;
      }
      title = `Give ${subject} ${formatFocusMinutes(suggestedMinutes)} today.`;
    } else {
      suggestedMinutes = 25;
      paceText = `Your weekly target is already met. Spend ${suggestedMinutes} minutes on ${subject} to turn a weak spot into a strength.`;
      title = `Protect your lead: review ${subject} for ${formatFocusMinutes(suggestedMinutes)}.`;
    }

    const reasons = [];
    if (avg !== null) reasons.push(`Avg confidence ${avg.toFixed(1)}/5`);
    if (daysSince === 0) reasons.push('Studied today');
    else if (daysSince === 1) reasons.push('Last studied yesterday');
    else if (daysSince !== null && daysSince >= 2) reasons.push(`Last studied ${daysSince} days ago`);

    return {
      empty: false,
      subject,
      subjectKey: weakest.key,
      suggestedMinutes,
      title,
      paceText,
      reasons,
      goalMet: week.goalMet,
      avgConfidence: avg,
      daysSince
    };
  }

  /* ------------------------------------------------------------------ */
  /* Rhythm, streak, exam countdown                                      */
  /* ------------------------------------------------------------------ */

  function getSevenDayStrip(sessions, todayKey) {
    const safe = Array.isArray(sessions) ? sessions : [];
    const byDate = new Map();
    safe.forEach((session) => {
      if (!session || !isInWeekWindow(session.date, todayKey)) return;
      byDate.set(session.date, (byDate.get(session.date) || 0) + (Number(session.minutes) || 0));
    });
    const start = addDays(todayKey, -(WEEK_DAYS - 1));
    const raw = [];
    let maxMinutes = 0;
    for (let i = 0; i < WEEK_DAYS; i += 1) {
      const date = addDays(start, i);
      const minutes = byDate.get(date) || 0;
      maxMinutes = Math.max(maxMinutes, minutes);
      raw.push({ date, minutes });
    }
    const days = raw.map((item) => {
      const d = dateKeyToUtc(item.date);
      return {
        date: item.date,
        weekday: WEEKDAYS_SHORT[d.getUTCDay()],
        weekdayLong: WEEKDAYS_LONG[d.getUTCDay()],
        dayNumber: d.getUTCDate(),
        minutes: item.minutes,
        isToday: item.date === todayKey,
        heightPercent: item.minutes > 0 && maxMinutes > 0 ? Math.max(14, Math.round((item.minutes / maxMinutes) * 100)) : 0
      };
    });
    return { days, maxMinutes, totalMinutes: raw.reduce((sum, item) => sum + item.minutes, 0) };
  }

  /**
   * Consecutive study days ending today (or yesterday if today hasn't been logged yet).
   * A streak is "at risk" when yesterday is the latest logged day.
   */
  function getStreak(sessions, todayKey) {
    const safe = Array.isArray(sessions) ? sessions : [];
    const dates = new Set(
      safe
        .filter((session) => session && isDateKey(session.date) && session.date <= todayKey)
        .map((session) => session.date)
    );
    const studiedToday = dates.has(todayKey);
    const cursor = studiedToday ? todayKey : addDays(todayKey, -1);
    if (!dates.has(cursor)) {
      return { days: 0, studiedToday, atRisk: false, message: 'Log a session today to start a streak.' };
    }
    let days = 0;
    let walk = cursor;
    while (dates.has(walk)) {
      days += 1;
      walk = addDays(walk, -1);
    }
    const atRisk = !studiedToday;
    return {
      days,
      studiedToday,
      atRisk,
      message: atRisk
        ? `${days}-day streak on the line — log today to keep it alive.`
        : `${days}-day streak and counting.`
    };
  }

  function getExamCountdown(exam, todayKey) {
    if (!exam || typeof exam.name !== 'string' || !exam.name.trim() || !isDateKey(exam.date)) return null;
    const days = diffDays(todayKey, exam.date);
    let label;
    if (days < 0) label = `Exam was ${formatGapPhrase(Math.abs(days))} ago`;
    else if (days === 0) label = 'Exam is today';
    else if (days === 1) label = '1 day to go';
    else label = `${days} days to go`;
    return { name: exam.name.trim(), date: exam.date, days, label, past: days < 0 };
  }

  /* ------------------------------------------------------------------ */
  /* History filtering                                                   */
  /* ------------------------------------------------------------------ */

  function filterSessions(sessions, filters) {
    const safe = Array.isArray(sessions) ? sessions : [];
    const f = filters || {};
    const query = String(f.query || '').trim().toLowerCase();
    const subject = f.subject || 'all';
    const from = f.from || '';
    const to = f.to || '';
    const invalidRange = Boolean(from && to && from > to);
    if (invalidRange) return { items: [], invalidRange: true, totalCount: safe.length };

    const items = safe
      .filter((session) => {
        if (!session) return false;
        if (subject !== 'all' && subjectKey(session.subject) !== subjectKey(subject)) return false;
        if (from && session.date < from) return false;
        if (to && session.date > to) return false;
        if (query) {
          const haystack = `${canonicalSubject(session.subject)} ${session.subject}`.toLowerCase();
          if (!haystack.includes(query)) return false;
        }
        return true;
      })
      .sort(compareSessionsNewest);

    return { items, invalidRange: false, totalCount: safe.length };
  }

  return {
    WEEK_DAYS,
    NEGLECT_DAYS,
    LOW_CONFIDENCE,
    MINUTES_MIN,
    MINUTES_MAX,
    CONFIDENCE_MIN,
    CONFIDENCE_MAX,
    GOAL_MIN_HOURS,
    GOAL_MAX_HOURS,
    MAX_LOOKBACK_DAYS,
    SUBJECT_MAX_LENGTH,
    SUBJECT_PRESETS,
    SCIENCE_KEY,
    SCIENCE_ALERT_MESSAGE,
    MONTHS_SHORT,
    WEEKDAYS_SHORT,
    WEEKDAYS_LONG,
    // dates
    isDateKey,
    toDateKey,
    getTodayKey,
    addDays,
    diffDays,
    weekdayIndex,
    formatLongDate,
    formatShortDate,
    getDateLabel,
    // subjects
    subjectKey,
    canonicalSubject,
    // formatting
    formatDuration,
    formatCompact,
    formatGoalHours,
    formatGapPhrase,
    formatFocusMinutes,
    // validation
    validateSessionInput,
    validateGoalInput,
    validateExamInput,
    // stats & logic
    getWindow,
    isInWeekWindow,
    getWeekStats,
    getShortfallMessage,
    compareSessionsNewest,
    getSubjectStats,
    getWeakestSubject,
    getSubjectBreakdown,
    getRevisionRadar,
    getScienceStatus,
    getSmartAlerts,
    getTodayFocus,
    getSevenDayStrip,
    getStreak,
    getExamCountdown,
    filterSessions
  };
});
