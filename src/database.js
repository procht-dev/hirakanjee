const path = require('path');
let app = null;
try {
  ({ app } = require('electron'));
} catch {
  app = null;
}
const Database = require('better-sqlite3');

const userDataDir = app && typeof app.getPath === 'function' ? app.getPath('userData') : path.join(__dirname, '..');
const dbPath = process.env.HIRAKANJEE_DB_PATH || path.join(userDataDir, 'hirakanjee.db');
const db = new Database(dbPath);

// Set up pragmas for performance and enable foreign keys
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.pragma('busy_timeout = 5000');

// SRS interval definitions in days:
// 0: New, 1: 4h (0.167d), 2: 8h (0.333d), 3: 1d, 4: 3d, 5: 7d, 6: 14d, 7: 30d, 8: 120d (Burned)
const SRS_INTERVALS = [0, 0.167, 0.333, 1.0, 3.0, 7.0, 14.0, 30.0, 120.0];

function clampScore(score) {
  const num = Number(score);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(100, num));
}

function normalizeTimestamp(ts) {
  if (!ts || typeof ts !== 'string') return '';
  const trimmed = ts.trim();
  if (/^\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}:\d{2}/.test(trimmed) && !/[Z+-]\d*$/.test(trimmed)) {
    return trimmed.replace(' ', 'T') + 'Z';
  }
  return trimmed;
}

function toLocalDateKey(input = new Date()) {
  const d = input instanceof Date ? input : new Date(normalizeTimestamp(String(input)) || input);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function initializeDatabase() {
  const transaction = db.transaction(() => {
    // Users table
    db.exec(`
      CREATE TABLE IF NOT EXISTS Users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // WritingMastery (legacy table preserved for compatibility)
    db.exec(`
      CREATE TABLE IF NOT EXISTS WritingMastery (
        user_id INTEGER NOT NULL,
        hiragana TEXT NOT NULL,
        mastery INTEGER NOT NULL DEFAULT 0,
        FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
        PRIMARY KEY (user_id, hiragana)
      );
    `);

    // CharacterMastery (Unified SRS for Hiragana, Katakana, Kanji)
    db.exec(`
      CREATE TABLE IF NOT EXISTS CharacterMastery (
        user_id INTEGER NOT NULL,
        script TEXT NOT NULL,
        char TEXT NOT NULL,
        mastery INTEGER NOT NULL DEFAULT 0,
        srs_stage INTEGER NOT NULL DEFAULT 0,
        interval_days REAL NOT NULL DEFAULT 0,
        ease_factor REAL NOT NULL DEFAULT 2.5,
        next_review_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
        last_practiced_at TEXT,
        total_reviews INTEGER NOT NULL DEFAULT 0,
        correct_reviews INTEGER NOT NULL DEFAULT 0,
        FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
        PRIMARY KEY (user_id, script, char)
      );
    `);

    // Practice Logs (session-level history)
    db.exec(`
      CREATE TABLE IF NOT EXISTS PracticeLogs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        script TEXT NOT NULL,
        char TEXT NOT NULL,
        score REAL NOT NULL,
        is_correct INTEGER NOT NULL,
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
        FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
      );
    `);

    // User Settings persistence
    db.exec(`
      CREATE TABLE IF NOT EXISTS UserSettings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    // Ensure default settings exist if not already populated
    try {
      const defaultSettings = [
        ['darkMode', false],
        ['appearance', 'classic'],
        ['accent', 'orange'],
        ['defaultPracticeMode', 'hiragana'],
      ];
      const insertSettingStmt = db.prepare(`
        INSERT OR IGNORE INTO UserSettings (key, value) VALUES (?, ?)
      `);
      for (const [k, v] of defaultSettings) {
        insertSettingStmt.run(k, JSON.stringify(v));
      }
    } catch (error) {
      // Ignore
    }

    // Lesson Progress persistence (for JLPT N5 grammar lessons & quizzes)
    db.exec(`
      CREATE TABLE IF NOT EXISTS LessonProgress (
        user_id INTEGER NOT NULL,
        lesson_id TEXT NOT NULL,
        completed INTEGER NOT NULL DEFAULT 0,
        quiz_score REAL DEFAULT 0,
        last_studied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
        PRIMARY KEY (user_id, lesson_id),
        FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
      );
    `);

    // Normalize any legacy space-separated SQLite datetime('now') strings to UTC ISO-8601
    db.exec(`
      UPDATE CharacterMastery
      SET next_review_at = replace(next_review_at, ' ', 'T') || 'Z'
      WHERE length(next_review_at) = 19 AND substr(next_review_at, 11, 1) = ' ';
      UPDATE CharacterMastery
      SET last_practiced_at = replace(last_practiced_at, ' ', 'T') || 'Z'
      WHERE last_practiced_at IS NOT NULL AND length(last_practiced_at) = 19 AND substr(last_practiced_at, 11, 1) = ' ';
      UPDATE PracticeLogs
      SET created_at = replace(created_at, ' ', 'T') || 'Z'
      WHERE length(created_at) = 19 AND substr(created_at, 11, 1) = ' ';
      UPDATE LessonProgress
      SET last_studied_at = replace(last_studied_at, ' ', 'T') || 'Z'
      WHERE length(last_studied_at) = 19 AND substr(last_studied_at, 11, 1) = ' ';
    `);

    // Create index on next_review_at for fast SRS queue lookups
    db.exec(`
      CREATE INDEX IF NOT EXISTS idx_char_srs ON CharacterMastery (user_id, next_review_at);
      CREATE INDEX IF NOT EXISTS idx_logs_created ON PracticeLogs (user_id, created_at);
      CREATE INDEX IF NOT EXISTS idx_lesson_prog ON LessonProgress (user_id, lesson_id);
    `);

    // Ensure default user exists
    db.prepare("INSERT OR IGNORE INTO Users (id, username) VALUES (1, 'default_user')").run();
  });

  try {
    transaction();
    console.log('Database initialized successfully with SRS tables.');
  } catch (err) {
    console.error('Database initialization failed:', err);
    throw err;
  }
}

/**
 * Records a practice attempt for a character, updates SRS stage, calculates next review interval,
 * and logs the attempt in PracticeLogs.
 */
function recordReview(userId, script, char, score) {
  if (!char || typeof char !== 'string') {
    throw new Error('Invalid character for review');
  }
  const safeScript = typeof script === 'string' && script.trim() ? script.trim() : 'hiragana';
  const safeScore = clampScore(score);
  const isCorrect = safeScore >= 70 ? 1 : 0;
  const nowMs = Date.now();
  const now = new Date(nowMs).toISOString();

  const getStmt = db.prepare(`
    SELECT * FROM CharacterMastery WHERE user_id = ? AND script = ? AND char = ?
  `);

  const upsertMastery = db.prepare(`
    INSERT INTO CharacterMastery (
      user_id, script, char, mastery, srs_stage, interval_days, ease_factor,
      next_review_at, last_practiced_at, total_reviews, correct_reviews
    ) VALUES (?, ?, ?, ?, ?, ?, 2.5, ?, ?, ?, ?)
    ON CONFLICT(user_id, script, char) DO UPDATE SET
      mastery = excluded.mastery,
      srs_stage = excluded.srs_stage,
      interval_days = excluded.interval_days,
      next_review_at = excluded.next_review_at,
      last_practiced_at = excluded.last_practiced_at,
      total_reviews = excluded.total_reviews,
      correct_reviews = excluded.correct_reviews
  `);

  const insertLog = db.prepare(`
    INSERT INTO PracticeLogs (user_id, script, char, score, is_correct, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const transaction = db.transaction(() => {
    const current = getStmt.get(userId, safeScript, char);

    let newStage = isCorrect ? 1 : 0;
    let newMastery = Math.round(safeScore);
    let totalReviews = 1;
    let correctReviews = isCorrect ? 1 : 0;
    let intervalDays = SRS_INTERVALS[newStage] ?? 0;
    let nextReviewDate = new Date(nowMs + intervalDays * 24 * 60 * 60 * 1000).toISOString();

    if (current) {
      totalReviews = current.total_reviews + 1;
      correctReviews = current.correct_reviews + (isCorrect ? 1 : 0);

      const existingNextMs = current.next_review_at
        ? new Date(normalizeTimestamp(current.next_review_at)).getTime()
        : 0;
      const isDue = !existingNextMs || Number.isNaN(existingNextMs) || existingNextMs <= nowMs;

      if (isCorrect) {
        if (isDue) {
          newStage = Math.min(8, (current.srs_stage || 0) + 1);
          intervalDays = SRS_INTERVALS[newStage] || 1.0;
          nextReviewDate = new Date(nowMs + intervalDays * 24 * 60 * 60 * 1000).toISOString();
        } else {
          // Early extra practice before scheduled review due time does not fast-forward SRS stage
          newStage = current.srs_stage || 1;
          intervalDays = current.interval_days || SRS_INTERVALS[newStage] || 1.0;
          nextReviewDate = normalizeTimestamp(current.next_review_at) || new Date(existingNextMs).toISOString();
        }
        newMastery = Math.min(100, Math.max(current.mastery, Math.round(safeScore * 0.4 + (newStage / 8) * 60)));
      } else {
        newStage = Math.max(0, (current.srs_stage || 1) - 2);
        newMastery = Math.max(0, current.mastery - 12);
        intervalDays = SRS_INTERVALS[newStage] ?? 0;
        nextReviewDate = new Date(nowMs + intervalDays * 24 * 60 * 60 * 1000).toISOString();
      }
    }

    upsertMastery.run(
      userId,
      safeScript,
      char,
      newMastery,
      newStage,
      intervalDays,
      nextReviewDate,
      now,
      totalReviews,
      correctReviews
    );
    insertLog.run(userId, safeScript, char, safeScore, isCorrect, now);

    // Legacy table update if hiragana
    if (safeScript === 'hiragana') {
      db.prepare(`
        INSERT INTO WritingMastery (user_id, hiragana, mastery) VALUES (?, ?, ?)
        ON CONFLICT(user_id, hiragana) DO UPDATE SET mastery = excluded.mastery
      `).run(userId, char, newMastery);
    }

    return {
      char,
      script: safeScript,
      score: safeScore,
      isCorrect,
      srsStage: newStage,
      mastery: newMastery,
      nextReviewAt: nextReviewDate,
    };
  });

  return transaction.immediate();
}

/**
 * Retrieves the characters currently due for SRS review (next_review_at <= now).
 */
function getSRSQueue(userId, limit = 20) {
  const nowIso = new Date().toISOString();
  const stmt = db.prepare(`
    SELECT script, char, mastery, srs_stage, next_review_at, total_reviews
    FROM CharacterMastery
    WHERE user_id = ? AND next_review_at <= ?
    ORDER BY next_review_at ASC
    LIMIT ?
  `);
  return stmt.all(userId, nowIso, limit);
}

/**
 * Returns overall learning metrics: total reviews, streak, counts per SRS tier.
 */
function getStats(userId) {
  const summaryStmt = db.prepare(`
    SELECT
      COUNT(*) as total_tracked,
      SUM(CASE WHEN srs_stage BETWEEN 1 AND 3 THEN 1 ELSE 0 END) as apprentice,
      SUM(CASE WHEN srs_stage BETWEEN 4 AND 5 THEN 1 ELSE 0 END) as guru,
      SUM(CASE WHEN srs_stage BETWEEN 6 AND 7 THEN 1 ELSE 0 END) as master,
      SUM(CASE WHEN srs_stage >= 8 THEN 1 ELSE 0 END) as burned,
      SUM(total_reviews) as total_reviews_all,
      SUM(correct_reviews) as correct_reviews_all,
      AVG(mastery) as avg_mastery
    FROM CharacterMastery
    WHERE user_id = ?
  `);
  const summary = summaryStmt.get(userId) || {};

  const nowIso = new Date().toISOString();
  const dueStmt = db.prepare(`
    SELECT COUNT(*) as due_count
    FROM CharacterMastery
    WHERE user_id = ? AND next_review_at <= ?
  `);
  const due = dueStmt.get(userId, nowIso) || { due_count: 0 };

  // Calculate streak in the user's local calendar timezone from PracticeLogs (no artificial day cap)
  const streakStmt = db.prepare(`
    SELECT created_at
    FROM PracticeLogs
    WHERE user_id = ?
    ORDER BY created_at DESC
  `);
  const todayKey = toLocalDateKey(new Date());
  const localDateSet = new Set();
  for (const r of streakStmt.all(userId)) {
    const key = toLocalDateKey(r.created_at);
    if (!key || (todayKey && key > todayKey)) continue;
    localDateSet.add(key);
  }
  const dates = Array.from(localDateSet).sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));

  let streak = 0;
  if (dates.length > 0) {
    const nowDate = new Date();
    const today = toLocalDateKey(nowDate);
    const yesterdayDate = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate() - 1);
    const yesterday = toLocalDateKey(yesterdayDate);

    const anchorStr = dates[0] === today ? today : (dates[0] === yesterday ? yesterday : null);

    if (anchorStr) {
      const [y, m, day] = anchorStr.split('-').map(Number);
      const cursor = new Date(y, m - 1, day);
      for (const d of dates) {
        const expectedStr = toLocalDateKey(cursor);
        if (d === expectedStr) {
          streak++;
          cursor.setDate(cursor.getDate() - 1);
        } else {
          break;
        }
      }
    }
  }

  return {
    totalTracked: summary.total_tracked || 0,
    apprentice: summary.apprentice || 0,
    guru: summary.guru || 0,
    master: summary.master || 0,
    burned: summary.burned || 0,
    totalReviews: summary.total_reviews_all || 0,
    accuracy: summary.total_reviews_all ? Math.round((summary.correct_reviews_all / summary.total_reviews_all) * 100) : 0,
    avgMastery: Math.round(summary.avg_mastery || 0),
    dueReviews: due.due_count || 0,
    currentStreak: streak,
  };
}

/**
 * Returns practice volume by date (last 180 days) for the activity heatmap.
 */
function getStreakHistory(userId) {
  const cutoffIso = new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString();
  const stmt = db.prepare(`
    SELECT created_at, score
    FROM PracticeLogs
    WHERE user_id = ? AND created_at >= ?
    ORDER BY created_at ASC
  `);
  const todayKey = toLocalDateKey(new Date());
  const grouped = new Map();
  for (const row of stmt.all(userId, cutoffIso)) {
    const dateKey = toLocalDateKey(row.created_at);
    if (!dateKey || (todayKey && dateKey > todayKey)) continue;
    const entry = grouped.get(dateKey) || { date: dateKey, count: 0, totalScore: 0 };
    entry.count += 1;
    entry.totalScore += Number(row.score) || 0;
    grouped.set(dateKey, entry);
  }
  return Array.from(grouped.values()).map((entry) => ({
    date: entry.date,
    count: entry.count,
    avg_score: entry.count > 0 ? entry.totalScore / entry.count : 0,
  }));
}

/**
 * Returns characters with lowest scores/accuracy for targeted weak-point drills.
 */
function getWeakCharacters(userId, limit = 8) {
  const stmt = db.prepare(`
    SELECT script, char, mastery, srs_stage, total_reviews,
           ROUND(CAST(correct_reviews AS REAL) / total_reviews * 100, 1) as accuracy
    FROM CharacterMastery
    WHERE user_id = ? AND total_reviews > 0 AND (mastery < 70 OR (correct_reviews * 1.0 / total_reviews) < 0.7)
    ORDER BY mastery ASC, accuracy ASC
    LIMIT ?
  `);
  return stmt.all(userId, limit);
}

/**
 * Settings Get and Save
 */
function getSettings() {
  const stmt = db.prepare('SELECT key, value FROM UserSettings');
  const rows = stmt.all();
  const settings = {};
  for (const r of rows) {
    try {
      settings[r.key] = JSON.parse(r.value);
    } catch {
      settings[r.key] = r.value;
    }
  }
  return settings;
}

function saveSetting(key, value) {
  if (!key || typeof key !== 'string') {
    throw new Error('Invalid setting key');
  }
  if (value === undefined) {
    throw new Error('Setting value cannot be undefined');
  }
  const valStr = JSON.stringify(value);
  if (typeof valStr !== 'string' || Buffer.byteLength(valStr, 'utf8') > 512 * 1024) {
    throw new Error('Setting value exceeds maximum allowed size');
  }
  const stmt = db.prepare(`
    INSERT INTO UserSettings (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);
  stmt.run(key, valStr);
}

/**
 * Lesson Progress tracking
 */
function getLessonProgress(userId = 1) {
  const stmt = db.prepare('SELECT lesson_id, completed, quiz_score, last_studied_at FROM LessonProgress WHERE user_id = ?');
  const rows = stmt.all(userId);
  const map = {};
  for (const r of rows) {
    map[r.lesson_id] = {
      completed: Boolean(r.completed),
      quizScore: r.quiz_score,
      lastStudiedAt: r.last_studied_at,
    };
  }
  return map;
}

function saveLessonProgress(userId = 1, lessonId, completed = true, quizScore = 0) {
  if (!lessonId || typeof lessonId !== 'string') {
    throw new Error('Invalid lessonId');
  }
  const safeScore = clampScore(quizScore);
  const nowIso = new Date().toISOString();
  const stmt = db.prepare(`
    INSERT INTO LessonProgress (user_id, lesson_id, completed, quiz_score, last_studied_at)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(user_id, lesson_id) DO UPDATE SET
      completed = MAX(completed, excluded.completed),
      quiz_score = MAX(quiz_score, excluded.quiz_score),
      last_studied_at = excluded.last_studied_at
  `);
  stmt.run(userId, lessonId, completed ? 1 : 0, safeScore, nowIso);
  return getLessonProgress(userId);
}

/**
 * Returns a map of character mastery stats for a given script ('kanji', 'hiragana', 'katakana').
 */
function getScriptMastery(userId = 1, script = 'kanji') {
  const stmt = db.prepare(`
    SELECT char, mastery, srs_stage, total_reviews, correct_reviews, last_practiced_at
    FROM CharacterMastery
    WHERE user_id = ? AND script = ?
  `);
  const rows = stmt.all(userId, script);
  const map = {};
  for (const r of rows) {
    map[r.char] = {
      mastery: r.mastery,
      srsStage: r.srs_stage,
      totalReviews: r.total_reviews,
      correctReviews: r.correct_reviews,
      lastPracticedAt: r.last_practiced_at,
    };
  }
  if (script === 'hiragana') {
    try {
      const wmRows = db.prepare('SELECT hiragana, mastery FROM WritingMastery WHERE user_id = ?').all(userId);
      for (const w of wmRows) {
        if (!map[w.hiragana]) {
          map[w.hiragana] = {
            mastery: w.mastery,
            srsStage: w.mastery >= 70 ? 2 : 1,
            totalReviews: 1,
            correctReviews: w.mastery >= 70 ? 1 : 0,
            lastPracticedAt: null,
          };
        }
      }
    } catch (e) {
      // Ignore legacy table errors
    }
  }

  return map;
}

/**
 * Toggles or sets learned status for a character directly without logging an SRS practice review.
 */
function setCharLearned(userId = 1, script = 'hiragana', char, isLearned = true) {
  if (!char || typeof char !== 'string') {
    throw new Error('Invalid character');
  }
  const safeScript = typeof script === 'string' && script.trim() ? script.trim() : 'hiragana';
  const nowMs = Date.now();
  const now = new Date(nowMs).toISOString();
  const stageOneInterval = SRS_INTERVALS[1];
  const futureReview = new Date(nowMs + stageOneInterval * 24 * 60 * 60 * 1000).toISOString();

  const txn = db.transaction(() => {
    if (isLearned) {
      db.prepare(`
        INSERT INTO CharacterMastery (
          user_id, script, char, mastery, srs_stage, interval_days, ease_factor,
          next_review_at, last_practiced_at, total_reviews, correct_reviews
        ) VALUES (?, ?, ?, 100, 1, ?, 2.5, ?, ?, 0, 0)
        ON CONFLICT(user_id, script, char) DO UPDATE SET
          mastery = MAX(mastery, 100),
          srs_stage = MAX(srs_stage, 1),
          interval_days = CASE WHEN srs_stage < 1 THEN excluded.interval_days ELSE interval_days END,
          next_review_at = CASE WHEN next_review_at <= excluded.last_practiced_at THEN excluded.next_review_at ELSE next_review_at END,
          last_practiced_at = excluded.last_practiced_at
      `).run(userId, safeScript, char, stageOneInterval, futureReview, now);

      if (safeScript === 'hiragana') {
        db.prepare(`
          INSERT INTO WritingMastery (user_id, hiragana, mastery) VALUES (?, ?, 100)
          ON CONFLICT(user_id, hiragana) DO UPDATE SET mastery = MAX(mastery, 100)
        `).run(userId, char);
      }
    } else {
      db.prepare('DELETE FROM CharacterMastery WHERE user_id = ? AND script = ? AND char = ?').run(userId, safeScript, char);
      if (safeScript === 'hiragana') {
        db.prepare('DELETE FROM WritingMastery WHERE user_id = ? AND hiragana = ?').run(userId, char);
      }
    }
  });
  txn();
  return getScriptMastery(userId, safeScript);
}

/**
 * Resets all learning progress (mastery, logs, lesson completions, exams, mistake bank) for the user.
 * Preserves UI/audio UserSettings.
 */
function resetAllProgress(userId = 1) {
  const deleteMastery = db.prepare('DELETE FROM CharacterMastery WHERE user_id = ?');
  const deleteWriting = db.prepare('DELETE FROM WritingMastery WHERE user_id = ?');
  const deleteLogs = db.prepare('DELETE FROM PracticeLogs WHERE user_id = ?');
  const deleteLessons = db.prepare('DELETE FROM LessonProgress WHERE user_id = ?');
  const deleteProgressSettings = db.prepare(
    "DELETE FROM UserSettings WHERE key IN ('progression_exams', 'mistake_bank')"
  );

  const txn = db.transaction(() => {
    deleteMastery.run(userId);
    try {
      deleteWriting.run(userId);
    } catch (e) {}
    deleteLogs.run(userId);
    deleteLessons.run(userId);
    deleteProgressSettings.run();
  });
  txn();

  return { success: true };
}

module.exports = {
  db,
  initializeDatabase,
  recordReview,
  getSRSQueue,
  getStats,
  getStreakHistory,
  getWeakCharacters,
  getSettings,
  saveSetting,
  getLessonProgress,
  saveLessonProgress,
  getScriptMastery,
  setCharLearned,
  resetAllProgress,
  toLocalDateKey,
  normalizeTimestamp,
  clampScore,
};
