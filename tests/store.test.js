'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../js/logic.js');
const S = require('../js/store.js');

const TODAY = '2026-12-19';
const NOW = new Date(2026, 11, 19, 17, 0, 0);

function memoryStorage(initial) {
  const data = Object.assign({}, initial || {});
  return {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    setItem(key, value) {
      data[key] = String(value);
    },
    removeItem(key) {
      delete data[key];
    },
    dump() {
      return Object.assign({}, data);
    }
  };
}

test('sample data produces the planned first-run dashboard', () => {
  const state = S.createSampleState(TODAY, NOW);
  assert.equal(state.meta.isDemo, true);
  assert.equal(state.settings.weeklyGoalHours, 10);
  assert.equal(state.settings.exam.name, 'Mid-term exams');

  const week = L.getWeekStats(state.sessions, TODAY, 10);
  assert.equal(week.totalMinutes, 180);
  assert.equal(week.totalLabel, '3h 00m');
  assert.equal(week.remainingMinutes, 420);
  assert.equal(L.getShortfallMessage(week.remainingMinutes), 'You’re 7 hours short of this week’s target.');

  const science = L.getScienceStatus(state.sessions, TODAY);
  assert.equal(science.active, true);
  assert.equal(science.daysSince, 3);
  assert.equal(science.message, L.SCIENCE_ALERT_MESSAGE);

  const weakest = L.getWeakestSubject(state.sessions, TODAY);
  assert.equal(weakest.subject, 'Science');
  assert.equal(weakest.avgConfidence, 2);

  const focus = L.getTodayFocus(state.sessions, TODAY, 10);
  assert.equal(focus.subject, 'Science');
  assert.equal(focus.suggestedMinutes, 60);
  assert.equal(focus.title, 'Give Science 60 minutes today.');

  assert.equal(L.getStreak(state.sessions, TODAY).days, 6);
  assert.equal(L.getExamCountdown(state.settings.exam, TODAY).days, 12);
  assert.equal(state.sessions.length, 11);
  assert.ok(state.sessions.some((item) => item.date < L.addDays(TODAY, -6)), 'older sessions exist for history/filter demos');
});

test('sample data is relative to today and shifts dates when generated on another day', () => {
  const otherDay = '2027-01-10';
  const state = S.createSampleState(otherDay, new Date(2027, 0, 10, 9, 0, 0));
  const week = L.getWeekStats(state.sessions, otherDay, 10);
  assert.equal(week.totalMinutes, 180);
  assert.equal(L.getScienceStatus(state.sessions, otherDay).daysSince, 3);
  assert.equal(L.getExamCountdown(state.settings.exam, otherDay).days, 12);
});

test('loadState seeds sample data on first run and reports it as first run', () => {
  const storage = memoryStorage();
  const result = S.loadState(storage, TODAY, NOW);
  assert.equal(result.isFirstRun, true);
  assert.equal(result.warning, null);
  assert.equal(result.state.meta.isDemo, true);
  assert.equal(result.state.sessions.length, 11);
});

test('saveState and loadState round-trip without losing records', () => {
  const storage = memoryStorage();
  const state = S.createEmptyState(8);
  state.sessions.push({
    id: 'abc',
    date: TODAY,
    subject: 'Science',
    minutes: 40,
    confidence: 2,
    createdAt: '2026-12-19T10:00:00.000Z',
    updatedAt: '2026-12-19T10:00:00.000Z'
  });
  state.settings.exam = { name: 'Unit test', date: '2026-12-24' };
  const saved = S.saveState(storage, state);
  assert.equal(saved.ok, true);

  const loaded = S.loadState(storage, TODAY, NOW);
  assert.equal(loaded.isFirstRun, false);
  assert.equal(loaded.warning, null);
  assert.deepEqual(loaded.state, state);
});

test('loadState handles missing storage and throwing storage gracefully', () => {
  const missing = S.loadState(null, TODAY, NOW);
  assert.equal(missing.state.meta.isDemo, true);
  assert.match(missing.warning, /blocked/);

  const broken = {
    getItem() {
      throw new Error('SecurityError');
    },
    setItem() {
      throw new Error('QuotaExceededError');
    }
  };
  const blocked = S.loadState(broken, TODAY, NOW);
  assert.match(blocked.warning, /blocked/);
  assert.equal(blocked.state.sessions.length, 11);
  assert.equal(S.saveState(broken, blocked.state).ok, false);
  assert.equal(S.saveState(null, blocked.state).ok, false);
});

test('loadState recovers from corrupt JSON and unsupported schema versions with a warning', () => {
  for (const raw of ['not-json{', JSON.stringify({ version: 99, sessions: [] }), JSON.stringify(null), JSON.stringify({ version: 1, sessions: 'nope' })]) {
    const storage = memoryStorage({ [S.STORE_KEY]: raw });
    const loaded = S.loadState(storage, TODAY, NOW);
    assert.equal(loaded.state.meta.isDemo, true);
    assert.equal(loaded.isFirstRun, true);
    assert.match(loaded.warning, /couldn’t be read/);
  }
});

test('normalizeLoadedState drops malformed sessions but keeps valid ones and safe defaults', () => {
  const raw = {
    version: 1,
    sessions: [
      { id: 'ok', date: TODAY, subject: ' science ', minutes: 30, confidence: 4, createdAt: 'x', updatedAt: 'y' },
      { id: 'bad-date', date: '2026-02-30', subject: 'Maths', minutes: 30, confidence: 4 },
      { id: 'bad-minutes', date: TODAY, subject: 'Maths', minutes: 0, confidence: 4 },
      { id: 'bad-minutes-2', date: TODAY, subject: 'Maths', minutes: 2000, confidence: 4 },
      { id: 'bad-confidence', date: TODAY, subject: 'Maths', minutes: 30, confidence: 8 },
      { id: 'blank-subject', date: TODAY, subject: '   ', minutes: 30, confidence: 3 },
      null,
      { id: 'ok', date: '2026-12-18', subject: 'Maths', minutes: 20, confidence: 3 }
    ],
    settings: { weeklyGoalHours: 999, exam: { name: '   ', date: TODAY } },
    meta: { isDemo: 'yes', seededOn: 'nonsense' }
  };
  const normalized = S.normalizeLoadedState(raw);
  assert.equal(normalized.sessions.length, 2);
  assert.equal(normalized.sessions[0].subject, 'Science');
  assert.notEqual(normalized.sessions[0].id, normalized.sessions[1].id, 'duplicate ids are replaced');
  assert.equal(normalized.settings.weeklyGoalHours, 10);
  assert.equal(normalized.settings.exam, null);
  assert.equal(normalized.meta.isDemo, false);
  assert.equal(normalized.meta.seededOn, null);
  assert.equal(S.normalizeLoadedState('not-an-object'), null);
});

test('normalizeLoadedState preserves a past exam date for display instead of crashing', () => {
  const raw = {
    version: 1,
    sessions: [],
    settings: { weeklyGoalHours: 8.5, exam: { name: 'Old exam', date: '2026-12-01' } },
    meta: { isDemo: false, seededOn: TODAY }
  };
  const normalized = S.normalizeLoadedState(raw);
  assert.equal(normalized.settings.weeklyGoalHours, 8.5);
  assert.deepEqual(normalized.settings.exam, { name: 'Old exam', date: '2026-12-01' });
  assert.equal(L.getExamCountdown(normalized.settings.exam, TODAY).past, true);
});

test('createEmptyState creates a clean non-demo state with the chosen goal', () => {
  const empty = S.createEmptyState(7.5);
  assert.deepEqual(empty.sessions, []);
  assert.equal(empty.settings.weeklyGoalHours, 7.5);
  assert.equal(empty.settings.exam, null);
  assert.equal(empty.meta.isDemo, false);
  assert.equal(S.createEmptyState('bad').settings.weeklyGoalHours, 10);
});

test('exportPayload wraps state with metadata and a timestamp', () => {
  const state = S.createEmptyState();
  const payload = S.exportPayload(state, '2026-12-19T12:00:00.000Z');
  assert.equal(payload.app, 'StudySprint');
  assert.equal(payload.schemaVersion, 1);
  assert.equal(payload.exportedAt, '2026-12-19T12:00:00.000Z');
  assert.deepEqual(payload.data, state);
});
