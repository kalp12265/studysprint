/*
 * StudySprint — browser-local persistence, sample data, and export helpers.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./logic.js'));
  } else {
    root.StudyStore = factory(root.StudyLogic);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (L) {
  'use strict';

  const STORE_KEY = 'studysprint.v1';
  const SCHEMA_VERSION = 1;
  const DEFAULT_GOAL_HOURS = 10;

  function createId() {
    try {
      if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.randomUUID === 'function') {
        return globalThis.crypto.randomUUID();
      }
    } catch (error) {
      /* ignore */
    }
    return 's-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  /**
   * Fictional sample data, generated relative to today.
   * Last 7 days total exactly 3h; goal 10h; Science last studied 3 days ago at confidence 2.
   */
  function createSampleState(todayKey, now) {
    const base = now instanceof Date ? now : new Date();
    const rows = [
      // offset, subject, minutes, confidence
      [0, 'Maths', 45, 3],
      [1, 'English', 30, 4],
      [2, 'Maths', 25, 3],
      [3, 'Science', 25, 2],
      [4, 'Computer Science', 30, 4],
      [5, 'English', 25, 5],
      [8, 'Science', 40, 2],
      [10, 'Computer Science', 50, 3],
      [12, 'History', 40, 4],
      [14, 'Science', 30, 2],
      [15, 'Maths', 50, 2]
    ];
    const sessions = rows.map((row, index) => {
      const offset = row[0];
      const stamp = new Date(base.getTime() - index * 60000).toISOString();
      return {
        id: `seed-${String(index + 1).padStart(2, '0')}`,
        date: L.addDays(todayKey, -offset),
        subject: row[1],
        minutes: row[2],
        confidence: row[3],
        createdAt: stamp,
        updatedAt: stamp
      };
    });
    return {
      version: SCHEMA_VERSION,
      sessions,
      settings: {
        weeklyGoalHours: DEFAULT_GOAL_HOURS,
        exam: { name: 'Mid-term exams', date: L.addDays(todayKey, 12) }
      },
      meta: { isDemo: true, seededOn: todayKey }
    };
  }

  function createEmptyState(goalHours) {
    const validGoal = L.validateGoalInput(goalHours == null ? DEFAULT_GOAL_HOURS : goalHours);
    return {
      version: SCHEMA_VERSION,
      sessions: [],
      settings: { weeklyGoalHours: validGoal.valid ? validGoal.value : DEFAULT_GOAL_HOURS, exam: null },
      meta: { isDemo: false, seededOn: null }
    };
  }

  function normalizeLoadedState(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    if (raw.version !== SCHEMA_VERSION || !Array.isArray(raw.sessions)) return null;

    const sessions = [];
    const seenIds = new Set();
    raw.sessions.forEach((session) => {
      if (!session || typeof session !== 'object') return;
      const subjectRaw = typeof session.subject === 'string' ? session.subject.trim().replace(/\s+/g, ' ') : '';
      const minutes = Number(session.minutes);
      const confidence = Number(session.confidence);
      if (!L.isDateKey(session.date)) return;
      if (!subjectRaw || subjectRaw.length > L.SUBJECT_MAX_LENGTH) return;
      if (!Number.isInteger(minutes) || minutes < L.MINUTES_MIN || minutes > L.MINUTES_MAX) return;
      if (!Number.isInteger(confidence) || confidence < L.CONFIDENCE_MIN || confidence > L.CONFIDENCE_MAX) return;
      let id = typeof session.id === 'string' && session.id.trim() ? session.id.trim() : createId();
      while (seenIds.has(id)) id = createId();
      seenIds.add(id);
      const fallbackStamp = new Date(0).toISOString();
      sessions.push({
        id,
        date: session.date,
        subject: L.canonicalSubject(subjectRaw),
        minutes,
        confidence,
        createdAt: typeof session.createdAt === 'string' && session.createdAt ? session.createdAt : fallbackStamp,
        updatedAt: typeof session.updatedAt === 'string' && session.updatedAt ? session.updatedAt : fallbackStamp
      });
    });

    const rawSettings = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
    const rawGoal = Number(rawSettings.weeklyGoalHours);
    const weeklyGoalHours = Number.isFinite(rawGoal) && rawGoal >= L.GOAL_MIN_HOURS && rawGoal <= L.GOAL_MAX_HOURS
      ? Math.round(rawGoal * 100) / 100
      : DEFAULT_GOAL_HOURS;

    let exam = null;
    if (rawSettings.exam && typeof rawSettings.exam === 'object') {
      const name = typeof rawSettings.exam.name === 'string' ? rawSettings.exam.name.trim().replace(/\s+/g, ' ') : '';
      if (name && name.length <= L.SUBJECT_MAX_LENGTH && L.isDateKey(rawSettings.exam.date)) {
        exam = { name, date: rawSettings.exam.date };
      }
    }

    const rawMeta = raw.meta && typeof raw.meta === 'object' ? raw.meta : {};
    return {
      version: SCHEMA_VERSION,
      sessions,
      settings: { weeklyGoalHours, exam },
      meta: {
        isDemo: rawMeta.isDemo === true,
        seededOn: L.isDateKey(rawMeta.seededOn) ? rawMeta.seededOn : null
      }
    };
  }

  /**
   * Load from a Storage-like object. Missing/broken storage falls back to sample data with a warning.
   */
  function loadState(storage, todayKey, now) {
    const today = todayKey || L.getTodayKey(now);
    const fallback = createSampleState(today, now);
    const storageWarning = 'Browser storage is blocked, so changes will disappear when you close this tab. Turn off private browsing or allow site data to save your sessions.';

    if (!storage) {
      return { state: fallback, isFirstRun: true, warning: storageWarning };
    }

    let raw;
    try {
      raw = storage.getItem(STORE_KEY);
    } catch (error) {
      return { state: fallback, isFirstRun: true, warning: storageWarning };
    }

    if (raw === null || raw === undefined) {
      return { state: fallback, isFirstRun: true, warning: null };
    }

    try {
      const parsed = JSON.parse(raw);
      const normalized = normalizeLoadedState(parsed);
      if (!normalized) {
        return {
          state: fallback,
          isFirstRun: true,
          warning: 'Saved data couldn’t be read, so sample data was loaded instead. Use the data menu to load sample data or clear everything.'
        };
      }
      return { state: normalized, isFirstRun: false, warning: null };
    } catch (error) {
      return {
        state: fallback,
        isFirstRun: true,
        warning: 'Saved data couldn’t be read, so sample data was loaded instead. Use the data menu to load sample data or clear everything.'
      };
    }
  }

  function saveState(storage, state) {
    if (!storage) {
      return { ok: false, error: 'Browser storage is unavailable.' };
    }
    try {
      storage.setItem(STORE_KEY, JSON.stringify(state));
      return { ok: true, error: null };
    } catch (error) {
      return { ok: false, error: 'Could not save to browser storage.' };
    }
  }

  function exportPayload(state, exportedAt) {
    return {
      app: 'StudySprint',
      schemaVersion: SCHEMA_VERSION,
      exportedAt: exportedAt || new Date().toISOString(),
      data: state
    };
  }

  return {
    STORE_KEY,
    SCHEMA_VERSION,
    DEFAULT_GOAL_HOURS,
    createId,
    createSampleState,
    createEmptyState,
    normalizeLoadedState,
    loadState,
    saveState,
    exportPayload
  };
});
