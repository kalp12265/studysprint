'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../js/logic.js');

const TODAY = '2026-12-19';

function session(overrides) {
  return Object.assign(
    {
      id: 'id-' + Math.random().toString(36).slice(2, 9),
      date: TODAY,
      subject: 'Maths',
      minutes: 45,
      confidence: 3,
      createdAt: '2026-12-19T09:00:00.000Z',
      updatedAt: '2026-12-19T09:00:00.000Z'
    },
    overrides || {}
  );
}

/* ----------------------------- dates ----------------------------- */

test('date keys validate real calendar dates only', () => {
  assert.equal(L.isDateKey('2026-12-19'), true);
  assert.equal(L.isDateKey('2028-02-29'), true);
  assert.equal(L.isDateKey('2026-02-30'), false);
  assert.equal(L.isDateKey('2026-13-01'), false);
  assert.equal(L.isDateKey('2026-00-10'), false);
  assert.equal(L.isDateKey('2026-12-1'), false);
  assert.equal(L.isDateKey('19-12-2026'), false);
  assert.equal(L.isDateKey(''), false);
  assert.equal(L.isDateKey(null), false);
});

test('addDays and diffDays follow the calendar, including month/year/leap boundaries', () => {
  assert.equal(L.addDays('2026-12-19', 1), '2026-12-20');
  assert.equal(L.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(L.addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(L.addDays('2028-03-01', -1), '2028-02-29');
  assert.equal(L.addDays(TODAY, -6), '2026-12-13');
  assert.equal(L.diffDays('2026-12-16', '2026-12-19'), 3);
  assert.equal(L.diffDays('2026-12-31', '2027-01-01'), 1);
  assert.equal(L.getWindow(TODAY).start, '2026-12-13');
  assert.equal(L.getWindow(TODAY).end, TODAY);
});

test('toDateKey uses local calendar parts and can be injected for tests', () => {
  const localDate = new Date(2026, 11, 19, 23, 59, 0);
  assert.equal(L.toDateKey(localDate), '2026-12-19');
  assert.equal(L.getTodayKey(new Date(2026, 0, 5, 0, 1, 0)), '2026-01-05');
  assert.equal(L.getDateLabel('2026-12-19', TODAY).primary, 'Today');
  assert.equal(L.getDateLabel('2026-12-18', TODAY).primary, 'Yesterday');
  assert.equal(L.getDateLabel('2026-12-11', TODAY).primary, '11 Dec');
  assert.equal(L.getDateLabel('2025-12-11', TODAY).primary, '11 Dec 2025');
});

/* --------------------------- validation -------------------------- */

test('valid session input returns cleaned values and canonical subject', () => {
  const result = L.validateSessionInput(
    { date: ' 2026-12-18 ', subject: '  science ', minutes: '45', confidence: '4' },
    { todayKey: TODAY, existingSessions: [] }
  );
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
  assert.deepEqual(result.value, { date: '2026-12-18', subject: 'Science', minutes: 45, confidence: 4 });
});

test('session validation rejects blanks and malformed fields', () => {
  const result = L.validateSessionInput(
    { date: '', subject: '   ', minutes: '', confidence: '' },
    { todayKey: TODAY }
  );
  assert.equal(result.valid, false);
  assert.equal(result.value, null);
  assert.ok(result.errors.date);
  assert.ok(result.errors.subject);
  assert.ok(result.errors.minutes);
  assert.ok(result.errors.confidence);
});

test('session validation rejects impossible, future, and too-old dates', () => {
  const base = { subject: 'Maths', minutes: '30', confidence: '3' };
  assert.match(L.validateSessionInput(Object.assign({}, base, { date: '2026-02-30' }), { todayKey: TODAY }).errors.date, /real calendar/);
  assert.match(L.validateSessionInput(Object.assign({}, base, { date: '2026-12-20' }), { todayKey: TODAY }).errors.date, /future/);
  assert.match(L.validateSessionInput(Object.assign({}, base, { date: '2025-12-18' }), { todayKey: TODAY }).errors.date, /last year/);
  assert.equal(L.validateSessionInput(Object.assign({}, base, { date: '2025-12-19' }), { todayKey: TODAY }).valid, true);
});

test('session validation rejects bad minutes and confidence values', () => {
  const base = { date: TODAY, subject: 'Maths' };
  assert.ok(L.validateSessionInput(Object.assign({}, base, { minutes: '0', confidence: '3' }), { todayKey: TODAY }).errors.minutes);
  assert.ok(L.validateSessionInput(Object.assign({}, base, { minutes: '-10', confidence: '3' }), { todayKey: TODAY }).errors.minutes);
  assert.ok(L.validateSessionInput(Object.assign({}, base, { minutes: '12.5', confidence: '3' }), { todayKey: TODAY }).errors.minutes);
  assert.ok(L.validateSessionInput(Object.assign({}, base, { minutes: '1441', confidence: '3' }), { todayKey: TODAY }).errors.minutes);
  assert.ok(L.validateSessionInput(Object.assign({}, base, { minutes: 'abc', confidence: '3' }), { todayKey: TODAY }).errors.minutes);
  assert.ok(L.validateSessionInput(Object.assign({}, base, { minutes: '30', confidence: '0' }), { todayKey: TODAY }).errors.confidence);
  assert.ok(L.validateSessionInput(Object.assign({}, base, { minutes: '30', confidence: '6' }), { todayKey: TODAY }).errors.confidence);
  assert.ok(L.validateSessionInput(Object.assign({}, base, { minutes: '30', confidence: '3.5' }), { todayKey: TODAY }).errors.confidence);
  assert.equal(L.validateSessionInput(Object.assign({}, base, { minutes: '1440', confidence: '5' }), { todayKey: TODAY }).valid, true);
});

test('session validation caps total minutes per day at 1,440 and excludes the session being edited', () => {
  const existing = [
    session({ id: 'a', date: TODAY, minutes: 800 }),
    session({ id: 'b', date: TODAY, minutes: 600 })
  ];
  const tooMuch = L.validateSessionInput(
    { date: TODAY, subject: 'Science', minutes: '41', confidence: '3' },
    { todayKey: TODAY, existingSessions: existing }
  );
  assert.equal(tooMuch.valid, false);
  assert.match(tooMuch.errors.minutes, /24 hours/);

  const exact = L.validateSessionInput(
    { date: TODAY, subject: 'Science', minutes: '40', confidence: '3' },
    { todayKey: TODAY, existingSessions: existing }
  );
  assert.equal(exact.valid, true);

  const editing = L.validateSessionInput(
    { date: TODAY, subject: 'Maths', minutes: '840', confidence: '3' },
    { todayKey: TODAY, existingSessions: existing, editingId: 'a' }
  );
  assert.equal(editing.valid, true);

  const editingTooMuch = L.validateSessionInput(
    { date: TODAY, subject: 'Maths', minutes: '841', confidence: '3' },
    { todayKey: TODAY, existingSessions: existing, editingId: 'a' }
  );
  assert.equal(editingTooMuch.valid, false);
});

test('subject length is capped at 40 characters', () => {
  const result = L.validateSessionInput(
    { date: TODAY, subject: 'x'.repeat(41), minutes: '30', confidence: '3' },
    { todayKey: TODAY }
  );
  assert.equal(result.valid, false);
  assert.match(result.errors.subject, /40/);
});

test('goal validation accepts realistic hours and rejects invalid values', () => {
  assert.deepEqual(L.validateGoalInput('10'), { valid: true, value: 10, error: null });
  assert.equal(L.validateGoalInput('7.5').value, 7.5);
  assert.equal(L.validateGoalInput('0.5').valid, true);
  assert.equal(L.validateGoalInput('168').valid, true);
  for (const bad of ['', '   ', '0', '-2', '168.5', 'abc', null, undefined]) {
    assert.equal(L.validateGoalInput(bad).valid, false, `expected ${String(bad)} to be rejected`);
  }
});

test('exam validation requires a name and non-past real date', () => {
  assert.deepEqual(
    L.validateExamInput({ name: '  Mid-term   exams ', date: '2026-12-31' }, { todayKey: TODAY }),
    { valid: true, errors: {}, value: { name: 'Mid-term exams', date: '2026-12-31' } }
  );
  assert.equal(L.validateExamInput({ name: '', date: TODAY }, { todayKey: TODAY }).valid, false);
  assert.match(L.validateExamInput({ name: 'Test', date: '2026-12-18' }, { todayKey: TODAY }).errors.date, /past/);
  assert.match(L.validateExamInput({ name: 'Test', date: '2026-02-30' }, { todayKey: TODAY }).errors.date, /real calendar/);
  assert.equal(L.validateExamInput({ name: 'Today exam', date: TODAY }, { todayKey: TODAY }).valid, true);
});

/* ---------------------------- week stats -------------------------- */

test('rolling 7-day window includes today and 6 prior days, excluding day 7 and the future', () => {
  const sessions = [
    session({ id: 'a', date: '2026-12-13', minutes: 60, confidence: 3 }), // 6 days ago — included
    session({ id: 'b', date: '2026-12-12', minutes: 100, confidence: 3 }), // 7 days ago — excluded
    session({ id: 'c', date: TODAY, minutes: 30, confidence: 3 }),
    session({ id: 'd', date: '2026-12-20', minutes: 500, confidence: 3 }) // future — excluded
  ];
  const stats = L.getWeekStats(sessions, TODAY, 10);
  assert.equal(stats.totalMinutes, 90);
  assert.equal(stats.sessionsInWindow, 2);
  assert.equal(stats.goalMinutes, 600);
  assert.equal(stats.remainingMinutes, 510);
  assert.equal(stats.goalMet, false);
  assert.equal(stats.totalLabel, '1h 30m');
  assert.equal(stats.totalSentence, '1 hr 30 min');
  assert.equal(stats.percent, 15);
});

test('goal progress stays under 100 until the target is actually met', () => {
  const justShort = L.getWeekStats([session({ minutes: 599 })], TODAY, 10);
  assert.equal(justShort.goalMet, false);
  assert.equal(justShort.percent, 99);
  assert.equal(justShort.remainingMinutes, 1);

  const exact = L.getWeekStats([session({ minutes: 600 })], TODAY, 10);
  assert.equal(exact.goalMet, true);
  assert.equal(exact.percent, 100);
  assert.equal(exact.remainingMinutes, 0);

  const over = L.getWeekStats([session({ minutes: 690 })], TODAY, 10);
  assert.equal(over.goalMet, true);
  assert.equal(over.percent, 100);
  assert.equal(over.rawPercent, 115);
  assert.equal(over.remainingMinutes, 0);
});

test('week stats return zeros for no sessions', () => {
  const stats = L.getWeekStats([], TODAY, 8);
  assert.equal(stats.totalMinutes, 0);
  assert.equal(stats.remainingMinutes, 480);
  assert.equal(stats.percent, 0);
  assert.equal(stats.goalMet, false);
  assert.equal(stats.goalLabel, '8h');
});

test('shortfall message reads naturally for hours, minutes, and mixed gaps', () => {
  assert.equal(L.getShortfallMessage(420), 'You’re 7 hours short of this week’s target.');
  assert.equal(L.getShortfallMessage(60), 'You’re 1 hour short of this week’s target.');
  assert.equal(L.getShortfallMessage(45), 'You’re 45 minutes short of this week’s target.');
  assert.equal(L.getShortfallMessage(90), 'You’re 1 hour 30 minutes short of this week’s target.');
  assert.equal(L.getShortfallMessage(0), 'You’re 0 minutes short of this week’s target.');
});

/* ------------------------- subject analytics ---------------------- */

test('weakest subject uses the lowest average confidence and reports supporting stats', () => {
  const sessions = [
    session({ subject: 'Maths', minutes: 60, confidence: 5 }),
    session({ subject: 'Maths', minutes: 60, confidence: 4 }),
    session({ subject: 'Science', minutes: 20, confidence: 2 }),
    session({ subject: 'Science', minutes: 20, confidence: 3 }),
    session({ subject: 'English', minutes: 30, confidence: 3 })
  ];
  const weakest = L.getWeakestSubject(sessions, TODAY);
  assert.equal(weakest.subject, 'Science'); // avg 2.5 beats English 3.0 and Maths 4.5
  assert.equal(weakest.avgConfidence, 2.5);
  assert.equal(weakest.lowestConfidence, 2);
  assert.equal(weakest.sessionCount, 2);
  assert.equal(L.getWeakestSubject([], TODAY), null);
});

test('weakest subject ties break by fewer recent minutes, then fewer total minutes, then name', () => {
  const tieOnRecent = [
    session({ subject: 'Biology', minutes: 90, confidence: 3, date: TODAY }),
    session({ subject: 'Chemistry', minutes: 30, confidence: 3, date: TODAY }),
    session({ subject: 'Biology', minutes: 30, confidence: 3, date: '2026-12-01' })
  ];
  assert.equal(L.getWeakestSubject(tieOnRecent, TODAY).subject, 'Chemistry');

  const exactTie = [
    session({ subject: 'Physics', minutes: 30, confidence: 3, date: TODAY }),
    session({ subject: 'Economics', minutes: 30, confidence: 3, date: TODAY })
  ];
  assert.equal(L.getWeakestSubject(exactTie, TODAY).subject, 'Economics');
});

test('subject grouping is case-insensitive and canonicalises preset names', () => {
  const sessions = [
    session({ subject: 'maths', minutes: 30, confidence: 3 }),
    session({ subject: 'MATHS', minutes: 20, confidence: 5 }),
    session({ subject: '  science ', minutes: 15, confidence: 2 }),
    session({ subject: 'science', minutes: 10, confidence: 4 })
  ];
  const breakdown = L.getSubjectBreakdown(sessions, TODAY);
  assert.equal(breakdown.length, 2);
  assert.equal(breakdown[0].subject, 'Maths');
  assert.equal(breakdown[0].minutes, 50);
  assert.equal(breakdown[0].sessionCount, 2);
  assert.equal(breakdown[1].subject, 'Science');
  assert.equal(breakdown[1].minutes, 25);
  const stats = L.getSubjectStats(sessions, TODAY);
  assert.equal(stats.find((s) => s.subject === 'Science').avgConfidence, 3);
});

test('subject breakdown covers only the rolling week and shares sum to 100', () => {
  const sessions = [
    session({ subject: 'Maths', minutes: 60, date: TODAY }),
    session({ subject: 'Science', minutes: 30, date: '2026-12-13' }),
    session({ subject: 'History', minutes: 500, date: '2026-12-12' })
  ];
  const breakdown = L.getSubjectBreakdown(sessions, TODAY);
  assert.deepEqual(breakdown.map((row) => [row.subject, row.minutes]), [['Maths', 60], ['Science', 30]]);
  assert.equal(breakdown[0].share, 67);
  assert.equal(breakdown[1].share, 33);
});

/* ---------------------------- alerts ------------------------------ */

test('Science alert is active at 3+ days or with no Science, and clears within 2 days', () => {
  const none = L.getScienceStatus([session({ subject: 'Maths' })], TODAY);
  assert.equal(none.active, true);
  assert.equal(none.daysSince, null);
  assert.equal(none.message, L.SCIENCE_ALERT_MESSAGE);
  assert.equal(L.SCIENCE_ALERT_MESSAGE, 'You haven’t studied Science for 3 days. Time to revise it!');

  const at3 = L.getScienceStatus([session({ subject: 'science', date: '2026-12-16' })], TODAY);
  assert.equal(at3.active, true);
  assert.equal(at3.daysSince, 3);
  assert.equal(at3.message, L.SCIENCE_ALERT_MESSAGE);
  assert.match(at3.supporting, /3 days ago/);
  assert.doesNotMatch(at3.supporting, /minutes/);

  const at5 = L.getScienceStatus([session({ subject: 'Science', date: '2026-12-14' })], TODAY);
  assert.equal(at5.daysSince, 5);
  assert.match(at5.supporting, /5 days ago/);

  for (const [daysAgo, date] of [[2, '2026-12-17'], [1, '2026-12-18'], [0, '2026-12-19']]) {
    const recent = L.getScienceStatus([session({ subject: 'SCIENCE', date })], TODAY);
    assert.equal(recent.active, false, `expected ${daysAgo} days ago to clear`);
    assert.equal(recent.daysSince, daysAgo);
    assert.notEqual(recent.message, L.SCIENCE_ALERT_MESSAGE);
    assert.match(recent.message, /Science is fresh/);
  }
});

test('Science alert disappears when a recent Science session is added and returns when it is removed', () => {
  const base = [session({ id: 's1', subject: 'Science', date: '2026-12-16' })];
  assert.equal(L.getScienceStatus(base, TODAY).active, true);
  const withRecent = base.concat([session({ id: 's2', subject: 'Science', date: TODAY })]);
  assert.equal(L.getScienceStatus(withRecent, TODAY).active, false);
  const afterDelete = withRecent.filter((item) => item.id !== 's2');
  assert.equal(L.getScienceStatus(afterDelete, TODAY).active, true);
});

test('smart alerts include science, shortfall, and confidence messages by default', () => {
  const sessions = [
    session({ subject: 'Maths', minutes: 120, confidence: 4, date: TODAY }),
    session({ subject: 'Science', minutes: 60, confidence: 2, date: '2026-12-16' })
  ];
  const { alerts, week } = L.getSmartAlerts(sessions, TODAY, 10);
  assert.equal(alerts.length, 3);
  assert.equal(week.remainingMinutes, 420);
  assert.equal(alerts[0].id, 'science');
  assert.equal(alerts[0].tone, 'urgent');
  assert.equal(alerts[0].title, 'You haven’t studied Science for 3 days. Time to revise it!');
  assert.equal(alerts[0].action.subject, 'Science');
  assert.equal(alerts[1].id, 'goal');
  assert.equal(alerts[1].title, 'You’re 7 hours short of this week’s target.');
  assert.equal(alerts[2].id, 'confidence');
  assert.match(alerts[2].title, /^Science is your lowest-confidence subject at 2\.0\/5\.$/);
});

test('smart alerts change state when data changes', () => {
  const before = [
    session({ subject: 'Maths', minutes: 150, confidence: 4, date: TODAY }),
    session({ subject: 'Science', minutes: 30, confidence: 2, date: '2026-12-16' })
  ];
  const oldAlerts = L.getSmartAlerts(before, TODAY, 10).alerts;
  assert.equal(oldAlerts[0].tone, 'urgent');
  assert.equal(oldAlerts[1].tone, 'caution');
  assert.match(oldAlerts[1].title, /7 hours short/);

  const repaired = before.map((item) => (item.subject === 'Science'
    ? Object.assign({}, item, { date: TODAY, confidence: 5 })
    : Object.assign({}, item, { confidence: 2 })));
  repaired.push(session({ subject: 'Maths', minutes: 420, confidence: 2, date: TODAY }));
  const newAlerts = L.getSmartAlerts(repaired, TODAY, 10).alerts;
  assert.equal(newAlerts[0].tone, 'good');
  assert.match(newAlerts[0].title, /Science is fresh/);
  assert.equal(newAlerts[0].action, null);
  assert.equal(newAlerts[1].tone, 'good');
  assert.match(newAlerts[1].title, /Weekly target hit/);
  assert.match(newAlerts[2].title, /^Maths is your lowest-confidence subject/);
});

test('smart alerts handle a brand-new empty app', () => {
  const { alerts, weakest } = L.getSmartAlerts([], TODAY, 10);
  assert.equal(weakest, null);
  assert.equal(alerts.length, 3);
  assert.equal(alerts[0].tone, 'urgent');
  assert.equal(alerts[1].title, 'You’re 10 hours short of this week’s target.');
  assert.equal(alerts[2].title, 'No confidence signals yet.');
});

/* ------------------------- Today's Focus -------------------------- */

test("Today's Focus recommends the weakest subject and a 7-day pace to close the gap", () => {
  const sessions = [
    session({ subject: 'Maths', minutes: 150, confidence: 3, date: TODAY }),
    session({ subject: 'Science', minutes: 30, confidence: 2, date: '2026-12-16' })
  ];
  const focus = L.getTodayFocus(sessions, TODAY, 10);
  assert.equal(focus.empty, false);
  assert.equal(focus.subject, 'Science');
  assert.equal(focus.suggestedMinutes, 60);
  assert.equal(focus.title, 'Give Science 60 minutes today.');
  assert.match(focus.paceText, /about 60 minutes a day for the next 7 days/);
  assert.match(focus.paceText, /7 hours gap/);
  assert.deepEqual(focus.reasons, ['Avg confidence 2.0/5', 'Last studied 3 days ago']);
});

test("Today's Focus switches to maintenance mode when the goal is already met", () => {
  const sessions = [
    session({ subject: 'Maths', minutes: 300, confidence: 4, date: TODAY }),
    session({ subject: 'Science', minutes: 300, confidence: 2, date: TODAY })
  ];
  const focus = L.getTodayFocus(sessions, TODAY, 10);
  assert.equal(focus.goalMet, true);
  assert.equal(focus.suggestedMinutes, 25);
  assert.equal(focus.subject, 'Science');
  assert.match(focus.title, /^Protect your lead: review Science for 25 minutes\.$/);
  assert.match(focus.paceText, /already met/);
});

test("Today's Focus has a helpful empty state and caps runaway suggestions", () => {
  const empty = L.getTodayFocus([], TODAY, 10);
  assert.equal(empty.empty, true);
  assert.equal(empty.subject, null);

  const bigGap = L.getTodayFocus([session({ minutes: 1 })], TODAY, 168);
  assert.equal(bigGap.empty, false);
  assert.equal(bigGap.suggestedMinutes, 180);
  assert.match(bigGap.paceText, /consider a weekly goal you can sustain/);
});

/* --------------------------- radar/streak ------------------------- */

test('revision radar flags quiet and low-confidence subjects and always considers Science', () => {
  const sessions = [
    session({ subject: 'Maths', minutes: 50, confidence: 4, date: TODAY }),
    session({ subject: 'Computer Science', minutes: 30, confidence: 4, date: '2026-12-15' }),
    session({ subject: 'English', minutes: 20, confidence: 4, date: '2026-12-18' })
  ];
  const radar = L.getRevisionRadar(sessions, TODAY);
  const names = radar.map((item) => item.subject);
  assert.ok(names.includes('Science'));
  assert.ok(names.includes('Computer Science'));
  assert.ok(!names.includes('Maths'));
  assert.ok(!names.includes('English'));
  const science = radar.find((item) => item.subject === 'Science');
  assert.equal(science.sessionCount, 0);
  assert.equal(science.daysSince, null);
  assert.equal(radar[0].subject, 'Science');

  assert.deepEqual(L.getRevisionRadar([], TODAY), []);
});

test('revision radar flags low confidence even when studied today', () => {
  const radar = L.getRevisionRadar([session({ subject: 'Maths', confidence: 2, date: TODAY })], TODAY);
  const maths = radar.find((item) => item.subject === 'Maths');
  assert.ok(maths);
  assert.equal(maths.avgConfidence, 2);
});

test('streak counts consecutive days ending today, or yesterday when today is not logged yet', () => {
  const contiguous = [
    session({ date: TODAY }),
    session({ date: '2026-12-18' }),
    session({ date: '2026-12-17' }),
    session({ date: '2026-12-15' })
  ];
  const active = L.getStreak(contiguous, TODAY);
  assert.equal(active.days, 3);
  assert.equal(active.studiedToday, true);
  assert.equal(active.atRisk, false);

  const atRisk = L.getStreak(contiguous.slice(1), TODAY);
  assert.equal(atRisk.days, 2);
  assert.equal(atRisk.studiedToday, false);
  assert.equal(atRisk.atRisk, true);
  assert.match(atRisk.message, /on the line/);

  const broken = L.getStreak([session({ date: '2026-12-17' })], TODAY);
  assert.equal(broken.days, 0);
  assert.equal(broken.atRisk, false);

  const futureOnly = L.getStreak([session({ date: '2026-12-20' })], TODAY);
  assert.equal(futureOnly.days, 0);
});

test('seven-day strip lists the 7-day window oldest to newest with relative bar heights', () => {
  const sessions = [
    session({ date: '2026-12-13', minutes: 30 }),
    session({ date: TODAY, minutes: 60 }),
    session({ date: '2026-12-12', minutes: 999 })
  ];
  const strip = L.getSevenDayStrip(sessions, TODAY);
  assert.equal(strip.days.length, 7);
  assert.equal(strip.days[0].date, '2026-12-13');
  assert.equal(strip.days[6].date, TODAY);
  assert.equal(strip.days[6].isToday, true);
  assert.equal(strip.days[6].minutes, 60);
  assert.equal(strip.days[6].heightPercent, 100);
  assert.equal(strip.days[0].heightPercent, 50);
  assert.equal(strip.days[1].heightPercent, 0);
  assert.equal(strip.maxMinutes, 60);
});

test('exam countdown calculates days and handles today and past dates', () => {
  assert.deepEqual(L.getExamCountdown({ name: 'Mock test', date: '2026-12-31' }, TODAY), {
    name: 'Mock test', date: '2026-12-31', days: 12, label: '12 days to go', past: false
  });
  assert.equal(L.getExamCountdown({ name: 'Test', date: TODAY }, TODAY).label, 'Exam is today');
  assert.equal(L.getExamCountdown({ name: 'Test', date: '2026-12-20' }, TODAY).label, '1 day to go');
  assert.equal(L.getExamCountdown({ name: 'Old', date: '2026-12-17' }, TODAY).past, true);
  assert.equal(L.getExamCountdown(null, TODAY), null);
  assert.equal(L.getExamCountdown({ name: '', date: TODAY }, TODAY), null);
});

/* ---------------------------- filtering --------------------------- */

test('filterSessions returns newest first and supports search, subject, and date range together', () => {
  const sessions = [
    session({ id: '1', date: '2026-12-15', subject: 'Science', minutes: 25, createdAt: '2026-12-15T10:00:00Z' }),
    session({ id: '2', date: '2026-12-19', subject: 'Maths', minutes: 45, createdAt: '2026-12-19T10:00:00Z' }),
    session({ id: '3', date: '2026-12-19', subject: 'Maths', minutes: 20, createdAt: '2026-12-19T11:00:00Z' }),
    session({ id: '4', date: '2026-12-17', subject: 'Computer Science', minutes: 30, createdAt: '2026-12-17T10:00:00Z' }),
    session({ id: '5', date: '2026-12-10', subject: 'History', minutes: 40, createdAt: '2026-12-10T10:00:00Z' })
  ];
  const all = L.filterSessions(sessions, {});
  assert.deepEqual(all.items.map((item) => item.id), ['3', '2', '4', '1', '5']);
  assert.equal(all.totalCount, 5);

  const maths = L.filterSessions(sessions, { subject: 'maths' });
  assert.deepEqual(maths.items.map((item) => item.id), ['3', '2']);

  const search = L.filterSessions(sessions, { query: 'science' });
  assert.deepEqual(search.items.map((item) => item.id), ['4', '1']);

  const range = L.filterSessions(sessions, { from: '2026-12-15', to: '2026-12-17' });
  assert.deepEqual(range.items.map((item) => item.id), ['4', '1']);

  const combo = L.filterSessions(sessions, { query: 'math', from: '2026-12-19', to: '2026-12-19', subject: 'Maths' });
  assert.deepEqual(combo.items.map((item) => item.id), ['3', '2']);
});

test('filterSessions reports an invalid date range without throwing', () => {
  const sessions = [session({ id: '1', date: TODAY })];
  const result = L.filterSessions(sessions, { from: '2026-12-18', to: '2026-12-10' });
  assert.equal(result.invalidRange, true);
  assert.deepEqual(result.items, []);
  assert.equal(result.totalCount, 1);

  const none = L.filterSessions(sessions, { query: 'does-not-exist' });
  assert.deepEqual(none.items, []);
  assert.equal(none.invalidRange, false);
});
