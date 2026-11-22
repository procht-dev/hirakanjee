import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

process.env.HIRAKANJEE_DB_PATH = ':memory:';
const require = createRequire(import.meta.url);
const dbMod = require('../src/database.js');

dbMod.initializeDatabase();

test('clampScore normalizes out-of-range and non-finite inputs', () => {
  assert.equal(dbMod.clampScore(120), 100);
  assert.equal(dbMod.clampScore(-5), 0);
  assert.equal(dbMod.clampScore('not-a-number'), 0);
  assert.equal(dbMod.clampScore(84.5), 84.5);
});

test('recordReview enforces SRS stage gate on early reviews and drops on failure', () => {
  dbMod.resetAllProgress(1);

  const first = dbMod.recordReview(1, 'hiragana', 'あ', 92);
  assert.equal(first.srsStage, 1);

  let row = dbMod.db
    .prepare("SELECT srs_stage, total_reviews, correct_reviews FROM CharacterMastery WHERE user_id = 1 AND script = 'hiragana' AND char = 'あ'")
    .get();
  assert.equal(row.total_reviews, 1);
  assert.equal(row.correct_reviews, 1);

  // Early practice before next_review_at should not inflate srs_stage
  const early = dbMod.recordReview(1, 'hiragana', 'あ', 95);
  assert.equal(early.srsStage, 1);

  row = dbMod.db
    .prepare("SELECT srs_stage, total_reviews, correct_reviews FROM CharacterMastery WHERE user_id = 1 AND script = 'hiragana' AND char = 'あ'")
    .get();
  assert.equal(row.total_reviews, 2);
  assert.equal(row.correct_reviews, 2);

  // Failing attempt lowers/resets stage
  const failed = dbMod.recordReview(1, 'hiragana', 'あ', 40);
  assert.equal(failed.srsStage, 0);

  row = dbMod.db
    .prepare("SELECT srs_stage, total_reviews, correct_reviews FROM CharacterMastery WHERE user_id = 1 AND script = 'hiragana' AND char = 'あ'")
    .get();
  assert.equal(row.total_reviews, 3);
  assert.equal(row.correct_reviews, 2);
});

test('setCharLearned toggles CharacterMastery without writing PracticeLogs', () => {
  dbMod.resetAllProgress(1);

  const mastery = dbMod.setCharLearned(1, 'hiragana', 'か', true);
  assert.equal(mastery['か'].mastery, 100);
  assert.ok(mastery['か'].srsStage >= 1);

  const logsCount = dbMod.db
    .prepare("SELECT COUNT(*) as cnt FROM PracticeLogs WHERE user_id = 1 AND char = 'か'")
    .get().cnt;
  assert.equal(logsCount, 0);

  const cleared = dbMod.setCharLearned(1, 'hiragana', 'か', false);
  assert.equal(cleared['か'], undefined);
});

test('getStreakHistory groups by local date, getStats ignores future streaks, and resetAllProgress preserves settings', () => {
  dbMod.resetAllProgress(1);
  dbMod.saveSetting('accent', 'green');

  const today = new Date();
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const tomorrow = new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000);

  const insertLog = dbMod.db.prepare(
    'INSERT INTO PracticeLogs (user_id, script, char, score, is_correct, created_at) VALUES (1, ?, ?, ?, ?, ?)'
  );
  insertLog.run('hiragana', 'さ', 90, 1, today.toISOString());
  insertLog.run('hiragana', 'し', 85, 1, yesterday.toISOString());
  insertLog.run('hiragana', 'す', 95, 1, tomorrow.toISOString());

  const history = dbMod.getStreakHistory(1);
  assert.ok(Array.isArray(history));
  const dates = new Set(history.map((d) => d.date));
  assert.ok(dates.has(dbMod.toLocalDateKey(today)));
  assert.ok(dates.has(dbMod.toLocalDateKey(yesterday)));

  const stats = dbMod.getStats(1);
  assert.equal(stats.currentStreak, 2);

  dbMod.resetAllProgress(1);
  assert.equal(dbMod.getStreakHistory(1).length, 0);
  assert.equal(dbMod.getStats(1).currentStreak, 0);
  assert.equal(dbMod.getSettings().accent, 'green');
});
