import test from 'node:test';
import assert from 'node:assert/strict';

import {
  getStoredProgression,
  isLessonUnlocked,
  isLevelUnlocked,
  isLessonCompleted,
  isLearningCompleted,
  isPracticeCompleted,
  recordQuizCompletion,
  markLessonSkipped,
  markLevelExamPassed,
  recordChainCompletion,
  resetProgression,
} from '../src/utils/progression.js';
import {
  getMistakeBank,
  recordMistake,
  recordMistakeReview,
  clearMistakeBank,
} from '../src/utils/mistakeBank.js';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, val) => store.set(key, String(val)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
  };
}

let prevStorage;

test.beforeEach(() => {
  prevStorage = globalThis.localStorage;
  globalThis.localStorage = createMemoryStorage();
});

test.afterEach(() => {
  globalThis.localStorage = prevStorage;
});

test('unknown IDs stay locked while N5 starter and exams behave correctly', () => {
  assert.equal(isLessonUnlocked('unknown-lesson-id', 'N5'), false);
  assert.equal(isLessonUnlocked('', 'N5'), false);
  assert.equal(isLessonUnlocked('basic-structure', 'N5'), true);
  assert.equal(isLessonUnlocked('n5-level-exam', 'N5'), true);
});

test('N4 and N3 levels require passing previous capstone exam with >= 80%', () => {
  assert.equal(isLevelUnlocked('N5'), true);
  assert.equal(isLevelUnlocked('N4'), false);
  assert.equal(isLessonUnlocked('te-agemasu-moraimasu-kuremasu', 'N4'), false);

  markLevelExamPassed('N5', 79);
  assert.equal(isLevelUnlocked('N4'), false);

  markLevelExamPassed('N5', 80);
  assert.equal(isLevelUnlocked('N4'), true);
  assert.equal(isLessonUnlocked('te-agemasu-moraimasu-kuremasu', 'N4'), true);
  assert.equal(isLevelUnlocked('N3'), false);

  markLevelExamPassed('N4', 88);
  assert.equal(isLevelUnlocked('N3'), true);
});

test('learning mode alone does not complete a lesson; practice requires >= 70%', () => {
  recordQuizCompletion('basic-structure', 'learning', 100);
  assert.equal(isLearningCompleted('basic-structure'), true);
  assert.equal(isPracticeCompleted('basic-structure'), false);
  assert.equal(isLessonCompleted('basic-structure'), false);
  assert.equal(isLessonUnlocked('japanese-pronouns', 'N5'), false);

  recordQuizCompletion('basic-structure', 'practice', 69);
  assert.equal(isPracticeCompleted('basic-structure'), false);
  assert.equal(isLessonCompleted('basic-structure'), false);

  recordQuizCompletion('basic-structure', 'practice', 70);
  assert.equal(isPracticeCompleted('basic-structure'), true);
  assert.equal(isLessonCompleted('basic-structure'), true);
  assert.equal(isLessonUnlocked('japanese-pronouns', 'N5'), true);
});

test('skip exam requires >= 80% and chain completion guards totalChainsCount > 0', () => {
  markLessonSkipped('japanese-pronouns', 75);
  assert.equal(isLessonCompleted('japanese-pronouns'), false);

  markLessonSkipped('japanese-pronouns', 80);
  assert.equal(isLessonCompleted('japanese-pronouns'), true);

  recordChainCompletion('temporal-words', 'chain-1', 100, 70, 0);
  assert.equal(isLessonCompleted('temporal-words'), false);

  recordChainCompletion('temporal-words', 'chain-1', 90, 70, 2);
  assert.equal(isLessonCompleted('temporal-words'), false);

  recordChainCompletion('temporal-words', 'chain-2', 85, 70, 2);
  assert.equal(isLessonCompleted('temporal-words'), true);

  resetProgression();
  assert.deepEqual(getStoredProgression(), { lessons: {}, exams: {} });
});

test('mistake bank deduplicates repeats and removes item after 2 consecutive passes', () => {
  clearMistakeBank();
  recordMistake({
    lessonId: 'basic-structure',
    prompt: 'Choose topic marker',
    question: '私＿学生です',
    options: ['は', 'を'],
    correctAnswer: 'は',
  });
  recordMistake({
    lessonId: 'basic-structure',
    prompt: 'Choose topic marker',
    question: '私＿学生です',
    options: ['は', 'を'],
    correctAnswer: 'は',
  });

  let bank = getMistakeBank();
  assert.equal(bank.length, 1);
  assert.equal(bank[0].mistakeCount, 2);

  const id = bank[0].id;
  bank = recordMistakeReview(id, true);
  assert.equal(bank.length, 1);
  assert.equal(bank[0].consecutiveCorrect, 1);

  bank = recordMistakeReview(id, true);
  assert.equal(bank.length, 0);
});
