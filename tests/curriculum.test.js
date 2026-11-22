import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  allN5Lessons,
  n5LevelExamLesson,
  generateN5LevelExamQuestions,
  getLessonById,
} from '../src/data/n5/n5Curriculum.js';
import {
  allN4Lessons,
  n4LevelExamLesson,
  getN4LessonById,
} from '../src/data/n4/n4Curriculum.js';
import { generateN4LevelExamQuestions } from '../src/data/n4/n4LevelExam.js';
import {
  allN3Lessons,
  n3LevelExamLesson,
  generateN3LevelExamQuestions,
  getN3LessonById,
} from '../src/data/n3/n3Curriculum.js';
import { kanjiAllData, kanjiN5Data, kanjiN4Data } from '../src/data/kanjiAllData.js';
import { hiraganaStrokeData } from '../src/data/hiraganaStrokeData.js';
import { katakanaStrokeData } from '../src/data/katakanaStrokeData.js';
import {
  N5_THEMATIC_TRACKS,
  N4_THEMATIC_TRACKS,
  N3_THEMATIC_TRACKS,
} from '../src/utils/skillTreeData.js';
import {
  N5_PREREQUISITE_IDS,
  N4_PREREQUISITE_IDS,
  N3_PREREQUISITE_IDS,
  N5_LISTENING_IDS,
  N4_LISTENING_IDS,
} from '../src/utils/progression.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('lesson IDs are unique within N5, N4, and N3 curricula', () => {
  for (const [label, lessons] of [
    ['N5', allN5Lessons],
    ['N4', allN4Lessons],
    ['N3', allN3Lessons],
  ]) {
    const ids = lessons.map((l) => l.id);
    assert.ok(ids.length > 0, `${label} should contain lessons`);
    assert.equal(new Set(ids).size, ids.length, `${label} has duplicate lesson IDs`);
  }
});

test('thematic tracks and prerequisite arrays only reference valid lesson IDs', () => {
  const n5Ids = new Set([...allN5Lessons.map((l) => l.id), n5LevelExamLesson.id]);
  const n4Ids = new Set([...allN4Lessons.map((l) => l.id), n4LevelExamLesson.id]);
  const n3Ids = new Set([...allN3Lessons.map((l) => l.id), n3LevelExamLesson.id]);

  for (const track of N5_THEMATIC_TRACKS) {
    for (const id of track.lessonIds) {
      assert.ok(n5Ids.has(id), `N5 track ${track.id} references unknown lesson "${id}"`);
    }
  }
  for (const track of N4_THEMATIC_TRACKS) {
    for (const id of track.lessonIds) {
      assert.ok(n4Ids.has(id), `N4 track ${track.id} references unknown lesson "${id}"`);
    }
  }
  for (const track of N3_THEMATIC_TRACKS) {
    for (const id of track.lessonIds) {
      assert.ok(n3Ids.has(id), `N3 track ${track.id} references unknown lesson "${id}"`);
    }
  }

  for (const id of [...N5_PREREQUISITE_IDS, ...N5_LISTENING_IDS]) {
    assert.ok(n5Ids.has(id), `N5 progression list references unknown lesson "${id}"`);
  }
  for (const id of [...N4_PREREQUISITE_IDS, ...N4_LISTENING_IDS]) {
    assert.ok(n4Ids.has(id), `N4 progression list references unknown lesson "${id}"`);
  }
  for (const id of N3_PREREQUISITE_IDS) {
    assert.ok(n3Ids.has(id), `N3 progression list references unknown lesson "${id}"`);
  }
});

test('lesson links in HomePage, ListenPage, and App redirects resolve to valid lessons', () => {
  const filesToCheck = [
    'src/App.jsx',
    'src/pages/HomePage.jsx',
    'src/pages/ListenPage.jsx',
  ];
  const linkRegex = /\/learn\/(n[345])\/([a-z0-9-]+)/g;

  for (const relPath of filesToCheck) {
    const content = fs.readFileSync(path.join(rootDir, relPath), 'utf8');
    let match;
    while ((match = linkRegex.exec(content)) !== null) {
      const [, level, lessonId] = match;
      const resolved =
        level === 'n5'
          ? getLessonById(lessonId) || (lessonId === n5LevelExamLesson.id ? n5LevelExamLesson : null)
          : level === 'n4'
          ? getN4LessonById(lessonId) || (lessonId === n4LevelExamLesson.id ? n4LevelExamLesson : null)
          : getN3LessonById(lessonId) || (lessonId === n3LevelExamLesson.id ? n3LevelExamLesson : null);
      assert.ok(resolved, `${relPath} links to invalid ${level.toUpperCase()} lesson "${lessonId}"`);
    }
  }
});

test('JLPT level exams contain valid 25-question MCQs without ambiguous underlined references', () => {
  const n5Exam = generateN5LevelExamQuestions();
  const n4Exam = generateN4LevelExamQuestions();
  const n3Exam = generateN3LevelExamQuestions();

  assert.ok(n5Exam.length >= 20, 'N5 exam should provide at least 20 questions');
  assert.equal(n4Exam.length, 25, 'N4 exam generator should return 25 questions');
  assert.equal(n4LevelExamLesson.quiz.length, 25, 'N4 exam lesson should contain 25 questions');
  assert.equal(n3Exam.length, 25, 'N3 exam generator should return 25 questions');
  assert.equal(n3LevelExamLesson.quiz.length, 25, 'N3 exam lesson should contain 25 questions');

  for (const [label, questions] of [
    ['N5 exam', n5Exam],
    ['N4 exam', n4Exam],
    ['N3 exam', n3Exam],
  ]) {
    for (const q of questions) {
      const promptText = q.question || q.prompt;
      assert.equal(typeof promptText, 'string', `${label} question missing prompt/question text`);
      if (q.type === 'word-bank') {
        assert.ok(Array.isArray(q.chips) && q.chips.length > 0, `${label} word-bank missing chips`);
        assert.ok(
          Array.isArray(q.correctOrder) && q.correctOrder.length > 0,
          `${label} word-bank missing correctOrder`
        );
      } else {
        assert.ok(Array.isArray(q.options) && q.options.length >= 2, `${label} missing options`);
        assert.ok(
          Number.isInteger(q.correctAnswer) &&
            q.correctAnswer >= 0 &&
            q.correctAnswer < q.options.length,
          `${label} has out-of-range correctAnswer on "${promptText}"`
        );
      }
      if (label === 'N3 exam') {
        assert.equal(
          /underlined/i.test(promptText),
          false,
          `N3 exam should not contain unformatted "underlined" prompts: ${promptText}`
        );
      }
    }
  }
});

test('character and kanji datasets match expected completeness counts', () => {
  assert.equal(kanjiAllData.length, 253);
  assert.equal(kanjiN5Data.length, 96);
  assert.equal(kanjiN4Data.length, 157);
  assert.ok(Object.keys(hiraganaStrokeData).length >= 71);
  assert.ok(Object.keys(katakanaStrokeData).length >= 71);
});
