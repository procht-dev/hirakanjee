/**
 * Hirakanjee Progression & Mastery Engine
 * Manages unlock states, prerequisite sequences, quiz completions,
 * skip tests, level exams, and Kanji character gating.
 */

import { N5_THEMATIC_TRACKS, N4_THEMATIC_TRACKS, N3_THEMATIC_TRACKS } from './skillTreeData.js';

export const N5_PREREQUISITE_IDS = [
  // 1. Grammar Foundations (9 - matches track-foundations)
  'basic-structure',
  'japanese-pronouns',
  'temporal-words',
  'directions-vocabulary',
  'question-words',
  'frequency-words',
  'demonstratives-kore-sore-are',
  'contrast-but-words',
  'choice-or-words',
  // 2. Numbers & Counters (3 - matches track-numbers-time)
  'numbers-1-100000',
  'telling-time',
  'calendar-dates',
  // 3. Adjectives (4)
  'adj-list',
  'adj-degree-words',
  'adj-levels-antonyms',
  'adj-conjugations',
  // 4. Verbs (11)
  'verb-movement',
  'verb-arimasu-imasu',
  'verb-40-masu',
  'verb-frequency',
  'verb-give-receive',
  'verb-tai-form',
  'verb-mashou',
  'verb-te-form',
  'verb-plain-forms',
  'verb-noun-modification',
  'verb-shitte-wakarimasu',
  // 5. Particles (5)
  'part-wa-ga',
  'part-essential-15',
  'part-de-vs-ni',
  'part-ni-vs-to-aimasu',
  'part-made-vs-made-ni',
  // 6. Vocabulary (3)
  'vocab-802-core',
  'vocab-family',
  'vocab-seasons-weather',
  // 7. Special Topics (6)
  'special-fractions',
  'special-quiz-symbols',
  'special-sou-omoimasu',
  'special-honorifics',
  'special-compliments',
  'special-sorry-late',
  // 8. Kanji (1)
  'kanji-n5-mastery',
];

export const N4_PREREQUISITE_IDS = [
  // Grammar (17)
  'te-agemasu-moraimasu-kuremasu', 'n-desu', 'node-nde', 'noni', 'mou-mada',
  'have-to-obligation', 'hazu', 'appearance-forms', 'purpose-forms',
  'tara-conditional', 'ba-conditional', 'to-conditional', 'nara-conditional',
  'passive-ukemi', 'causative-shieki', 'keigo-polite', 'koso-particle',
  // Verbs (5)
  'potential-form', 'volitional-form', 'verb-plus-verb',
  'transitive-intransitive', 'verbs-346-plain-forms',
  // Adjectives (1)
  'adjectives-n4-120',
  // Kanji (4)
  'n4-kanji-quiz-100', 'n4-kanji-quiz-150-mobile',
  'n4-kanji-quiz-34-days-email', 'n4-kanji-videos-flashcards-youtube',
  // Listening (5)
  'n4-listening-01-10', 'n4-listening-11-20', 'n4-listening-21-30',
  'n4-listening-31-40', 'n4-listening-41-50',
  // Practice (14)
  'n4-indefinite-pronouns', 'n4-node-cause', 'n4-koto-ga-dekimasu',
  'n4-volitional-applications', 'n4-dake-shika-mo', 'n4-noni-contrast',
  'n4-mae-ni-sequence', 'n4-adjective-connective', 'n4-modifying-noun',
  'n4-ni-shimasu-decisions', 'n4-ka-dou-ka-uncertainty',
  'n4-to-omoimasu-opinions', 'n4-tara-when-sequence', 'n4-tara-if-conditional',
];

export const N5_LISTENING_IDS = ['listening-n5-mastery'];
export const N4_LISTENING_IDS = [
  'n4-listening-01-10',
  'n4-listening-11-20',
  'n4-listening-21-30',
  'n4-listening-31-40',
  'n4-listening-41-50',
];

export const N3_PREREQUISITE_IDS = [
  // 1. Essential Grammar (16)
  'n3-grammar-time-opportunity',
  'n3-grammar-cause-consequence',
  'n3-grammar-substitution-contrast',
  'n3-grammar-tendencies-impressions',
  'n3-grammar-limitation-emphasis',
  'n3-grammar-nominalization-rules',
  'n3-grammar-degree-extent',
  'n3-grammar-topic-reference',
  'n3-grammar-wake-family',
  'n3-grammar-obligation-imperative',
  'n3-grammar-expectation-belief',
  'n3-grammar-passive-causative',
  'n3-grammar-moment-and-state',
  'n3-grammar-change-and-habit',
  'n3-grammar-scope-and-inclusion',
  'n3-grammar-concession-and-despite',
  // 2. Kanji & YouTube Video Drills (5)
  'n3-kanji-quiz-vol1-youtube',
  'n3-kanji-quiz-vol2-youtube',
  'n3-kanji-quiz-vol3-youtube',
  'n3-kanji-quiz-vol4-youtube',
  'n3-kanji-150-speed-challenge-youtube',
  // 3. Grammar Skill Building Series (4)
  'n3-grammar-drills-set-a',
  'n3-grammar-drills-set-b',
  'n3-grammar-drills-set-c',
  'n3-grammar-drills-set-d',
  // 4. Study Plan & Roadmap (1)
  'n3-study-plan-timeline',
];

const STORAGE_KEY = 'hirakanjee_progression_v2';

/**
 * Loads progression data from localStorage.
 */
export function getStoredProgression() {
  if (typeof localStorage === 'undefined') {
    return { lessons: {}, exams: {} };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.warn('Failed to parse stored progression:', e);
  }
  return {
    lessons: {},
    exams: {},
  };
}

/**
 * Saves progression data to localStorage and fires a local event.
 */
export function saveProgression(data) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    if (typeof window !== 'undefined' && window.dispatchEvent) {
      window.dispatchEvent(new CustomEvent('progressionUpdated', { detail: data }));
    }
  } catch (e) {
    console.warn('Failed to persist progression:', e);
  }
}

/**
 * Merges SQLite db lesson progress with progression store.
 */
export function syncDbLessonProgress(dbProgressMap) {
  if (!dbProgressMap || typeof dbProgressMap !== 'object') return getStoredProgression();
  const current = getStoredProgression();
  let changed = false;

  Object.entries(dbProgressMap).forEach(([lessonId, prog]) => {
    if (prog?.completed) {
      if (!current.lessons[lessonId]) {
        current.lessons[lessonId] = {
          completed: true,
          learningCompleted: true,
          practiceCompleted: true,
          quizScore: prog.quizScore || 100,
        };
        changed = true;
      } else if (!current.lessons[lessonId].completed) {
        current.lessons[lessonId].completed = true;
        current.lessons[lessonId].learningCompleted = true;
        current.lessons[lessonId].practiceCompleted = true;
        changed = true;
      }
    }
  });

  if (changed) {
    saveProgression(current);
  }
  return current;
}

/**
 * Merges SQLite-persisted level exam records into the local progression store.
 */
export function syncDbExamProgress(dbExamsMap) {
  if (!dbExamsMap || typeof dbExamsMap !== 'object') return getStoredProgression();
  const current = getStoredProgression();
  if (!current.exams) current.exams = {};
  let changed = false;

  Object.entries(dbExamsMap).forEach(([level, exam]) => {
    if (exam?.passed && !current.exams[level]?.passed) {
      current.exams[level] = {
        passed: true,
        score: exam.score || 80,
        passedAt: exam.passedAt || new Date().toISOString(),
      };
      changed = true;
    }
  });

  if (changed) {
    saveProgression(current);
  }
  return current;
}

/**
 * Checks if a specific lesson is completed (both quizzes done or skipped).
 */
export function isLessonCompleted(lessonId, progData = null) {
  const data = progData || getStoredProgression();
  const entry = data.lessons?.[lessonId];
  if (!entry) return false;
  return Boolean(entry.completed || entry.skipped);
}

/**
 * Checks if a lesson has completed its learning quiz.
 */
export function isLearningCompleted(lessonId, progData = null) {
  const data = progData || getStoredProgression();
  return Boolean(data.lessons?.[lessonId]?.learningCompleted || data.lessons?.[lessonId]?.skipped);
}

/**
 * Checks if a lesson has completed its practice quiz.
 */
export function isPracticeCompleted(lessonId, progData = null) {
  const data = progData || getStoredProgression();
  return Boolean(data.lessons?.[lessonId]?.practiceCompleted || data.lessons?.[lessonId]?.skipped);
}

function isTestingUnlockAllActive() {
  if (typeof localStorage === 'undefined') return false;
  try {
    const val = localStorage.getItem('hirakanjee_unlockAllLessons');
    return val === 'true' || JSON.parse(val) === true;
  } catch (e) {
    return false;
  }
}

/**
 * Checks if a JLPT level is unlocked.
 * N5 is always unlocked.
 * N4 requires passing the N5 Comprehensive Level Exam.
 * N3 requires passing the N4 Comprehensive Level Exam.
 */
export function isLevelUnlocked(level, progData = null) {
  if (isTestingUnlockAllActive()) return true;
  if (level === 'N5') return true;
  const data = progData || getStoredProgression();
  if (level === 'N4') {
    return Boolean(data.exams?.['N5']?.passed);
  }
  if (level === 'N3') {
    return Boolean(data.exams?.['N4']?.passed);
  }
  if (level === 'N2') {
    return Boolean(data.exams?.['N3']?.passed);
  }
  if (level === 'N1') {
    return Boolean(data.exams?.['N2']?.passed);
  }
  return false;
}

/**
 * Checks if a lesson is unlocked.
 * 
 * Rules:
 * 1. Listening lessons are always unlocked (optional independent tracks).
 * 2. Exam lessons:
 *    - n5-level-exam: always unlocked (can be challenged anytime or taken at end).
 *    - n4-level-exam: unlocked when N4 is unlocked.
 * 3. First lesson of a level:
 *    - N5 Lesson 1 (basic-structure): unlocked by default!
 *    - N4 Lesson 1 (te-form-kara): unlocked if N4 level is unlocked.
 * 4. Subsequent lessons in order:
 *    - Unlocked if the immediately preceding lesson in the prerequisite chain is completed.
 *    - Also unlocked if this lesson itself was already skipped or completed.
 */
function checkTrackOrLinearUnlock(tracks, prereqIds, lessonId, starterAllowed, data, isN5 = false) {
  const isFoundationCompleted = isN5 ? isLessonCompleted('basic-structure', data) : starterAllowed;

  for (const track of tracks) {
    const idx = track.lessonIds.indexOf(lessonId);
    if (idx !== -1) {
      if (isN5) {
        if (track.id === 'track-foundations') {
          if (idx === 0) return true;
          return isLessonCompleted(track.lessonIds[idx - 1], data);
        }
        if (idx === 0) return Boolean(isFoundationCompleted);
        return isLessonCompleted(track.lessonIds[idx - 1], data);
      }
      if (idx === 0) return Boolean(starterAllowed);
      return isLessonCompleted(track.lessonIds[idx - 1], data);
    }
  }

  const idx = prereqIds.indexOf(lessonId);
  if (idx === -1) return false;
  if (idx === 0) return isN5 ? true : Boolean(starterAllowed);
  return isLessonCompleted(prereqIds[idx - 1], data);
}

export function isLessonUnlocked(lessonId, level = 'N5', progData = null) {
  if (!lessonId || typeof lessonId !== 'string') return false;
  if (isTestingUnlockAllActive()) return true;

  // 1. Listening lessons are always unlocked by default (N4 listening requires N4 unlocked)
  if (N5_LISTENING_IDS.includes(lessonId)) return true;
  if (N4_LISTENING_IDS.includes(lessonId)) {
    return isLevelUnlocked('N4', progData);
  }

  // 2. Comprehensive Level Exams
  if (lessonId === 'n5-level-exam') return true;
  if (lessonId === 'n4-level-exam') {
    return isLevelUnlocked('N4', progData);
  }
  if (lessonId === 'n3-level-exam') {
    return isLevelUnlocked('N3', progData);
  }

  const data = progData || getStoredProgression();

  // If already completed or skipped, definitely unlocked
  if (isLessonCompleted(lessonId, data)) return true;

  const isN3 = level === 'N3' || N3_PREREQUISITE_IDS.includes(lessonId) || lessonId.startsWith('n3-');
  const isN4 = level === 'N4' || N4_PREREQUISITE_IDS.includes(lessonId) || lessonId.startsWith('n4-');

  if (isN3) {
    const unlockedN3 = isLevelUnlocked('N3', data);
    if (!unlockedN3) return false;
    return checkTrackOrLinearUnlock(N3_THEMATIC_TRACKS, N3_PREREQUISITE_IDS, lessonId, unlockedN3, data, false);
  }

  if (isN4) {
    const unlockedN4 = isLevelUnlocked('N4', data);
    if (!unlockedN4) return false;
    return checkTrackOrLinearUnlock(N4_THEMATIC_TRACKS, N4_PREREQUISITE_IDS, lessonId, unlockedN4, data, false);
  }

  // N5 Parallel Thematic Tracks
  if (lessonId === 'basic-structure') return true;
  return checkTrackOrLinearUnlock(N5_THEMATIC_TRACKS, N5_PREREQUISITE_IDS, lessonId, true, data, true);
}

/**
 * Checks if Kanji characters of a given level ('N5' or 'N4') are unlocked.
 * N5 Kanji unlock when the N5 Kanji lesson ('kanji-n5-mastery') is unlocked.
 * N4 Kanji unlock when the N4 Kanji lesson ('n4-kanji-quiz-100') is unlocked.
 */
export function isKanjiUnlocked(kanjiLevel = 'N5', progData = null) {
  if (isTestingUnlockAllActive()) return true;

  const data = progData || getStoredProgression();
  if (kanjiLevel === 'N5') {
    return isLessonUnlocked('kanji-n5-mastery', 'N5', data);
  }
  if (kanjiLevel === 'N4') {
    return isLevelUnlocked('N4', data) && isLessonUnlocked('n4-kanji-quiz-100', 'N4', data);
  }
  return false;
}

/**
 * Records completion of either 'learning' or 'practice' quiz for a lesson.
 * Unlocks the next lesson in order once both are completed (or for practice-only lessons).
 */
export function recordQuizCompletion(lessonId, quizMode, score = 100, isUpperLevel = false) {
  const safeScore = Number.isFinite(Number(score)) ? Math.max(0, Math.min(100, Math.round(Number(score)))) : 0;
  const data = getStoredProgression();
  const current = data.lessons[lessonId] || {
    learningCompleted: false,
    practiceCompleted: false,
    completed: false,
    quizScore: 0,
  };

  if (quizMode === 'learning') {
    if (safeScore >= 70) {
      current.learningCompleted = true;
    }
    current.learningScore = Math.max(current.learningScore || 0, safeScore);
  } else if (quizMode === 'practice') {
    if (safeScore >= 70) {
      current.practiceCompleted = true;
    }
    current.practiceScore = Math.max(current.practiceScore || 0, safeScore);
  }

  current.quizScore = Math.max(current.quizScore || 0, safeScore);
  current.lastStudiedAt = new Date().toISOString();

  // Only a passed Practice Quiz, Skip Test, or complete Quiz Chain marks the lesson completed
  current.completed = Boolean(current.completed || current.practiceCompleted || current.skipped);

  data.lessons[lessonId] = current;
  saveProgression(data);

  // Sync to window.db SQLite if available
  if (typeof window !== 'undefined' && window.db?.saveLessonProgress && current.completed) {
    window.db
      .saveLessonProgress(lessonId, true, current.quizScore)
      .catch((err) => console.warn('SQLite progress save error:', err));
  }

  return current;
}

/**
 * Marks a lesson as passed via Skip Exam (test-out).
 * Immediately unlocks this lesson and the next in line.
 */
export function markLessonSkipped(lessonId, score = 100) {
  const safeScore = Number.isFinite(Number(score)) ? Math.max(0, Math.min(100, Math.round(Number(score)))) : 0;
  const data = getStoredProgression();
  if (safeScore < 80) {
    return data.lessons?.[lessonId] || null;
  }
  const entry = data.lessons[lessonId] || {};
  entry.skipped = true;
  entry.completed = true;
  entry.learningCompleted = true;
  entry.practiceCompleted = true;
  entry.quizScore = Math.max(entry.quizScore || 0, safeScore);
  entry.skippedAt = new Date().toISOString();
  data.lessons[lessonId] = entry;
  saveProgression(data);

  if (typeof window !== 'undefined' && window.db?.saveLessonProgress) {
    window.db
      .saveLessonProgress(lessonId, true, entry.quizScore)
      .catch((err) => console.warn('SQLite progress save error:', err));
  }

  return entry;
}

/**
 * Marks a JLPT level certification exam as passed.
 * Unlocks the next JLPT level (e.g. N5 passed -> N4 unlocked).
 */
export function markLevelExamPassed(level, score = 100) {
  const safeScore = Number.isFinite(Number(score)) ? Math.max(0, Math.min(100, Math.round(Number(score)))) : 0;
  const data = getStoredProgression();
  if (safeScore < 80) {
    return data.exams?.[level] || null;
  }
  if (!data.exams) data.exams = {};
  data.exams[level] = {
    passed: true,
    score: Math.max(data.exams[level]?.score || 0, safeScore),
    passedAt: new Date().toISOString(),
  };
  saveProgression(data);

  if (typeof window !== 'undefined' && window.db?.saveSetting) {
    window.db
      .saveSetting('progression_exams', data.exams)
      .catch((err) => console.warn('SQLite exam save error:', err));
  }

  return data.exams[level];
}

/**
 * Resets all progression data back to initial default state:
 * - Empty lessons (all locked except Lesson 1 & listening)
 * - Empty exams (all levels locked except N5)
 * Persists to localStorage and fires 'progressionUpdated'.
 */
export function resetProgression() {
  const initial = {
    lessons: {},
    exams: {},
  };
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    } catch (e) {
      console.warn('Failed to reset progression storage:', e);
    }
  }
  if (typeof window !== 'undefined' && window.dispatchEvent) {
    window.dispatchEvent(new CustomEvent('progressionUpdated', { detail: initial }));
  }
  return initial;
}

/**
 * Records completion of an individual quiz chain within a lesson.
 * Updates lesson completion and mastery score accordingly.
 */
export function recordChainCompletion(lessonId, chainId, score, passMark = 70, totalChainsCount = null) {
  const data = getStoredProgression();
  if (!data.lessons) data.lessons = {};
  if (!data.lessons[lessonId]) data.lessons[lessonId] = {};
  if (!data.lessons[lessonId].chains) data.lessons[lessonId].chains = {};
  const prev = data.lessons[lessonId].chains[chainId] || { attempts: 0 };
  data.lessons[lessonId].chains[chainId] = {
    completed: score >= passMark,
    score,
    attempts: (prev.attempts || 0) + 1,
    completedAt: new Date().toISOString()
  };
  const chains = data.lessons[lessonId].chains;
  const completedChains = Object.values(chains).filter(c => c.completed);
  const completedScores = completedChains.map(c => c.score);
  data.lessons[lessonId].masteryScore = completedScores.length
    ? Math.round(completedScores.reduce((a, b) => a + b, 0) / completedScores.length) : null;
  data.lessons[lessonId].firstChainCompleted = completedChains.length > 0;

  const isAllChainsDone =
    Number.isInteger(totalChainsCount) && totalChainsCount > 0
      ? completedChains.length >= totalChainsCount
      : false;

  if (isAllChainsDone) {
    data.lessons[lessonId].completed = true;
    data.lessons[lessonId].practiceCompleted = true;
    data.lessons[lessonId].quizScore = Math.max(
      data.lessons[lessonId].quizScore || 0,
      data.lessons[lessonId].masteryScore || score
    );
  }

  saveProgression(data);

  // Sync to SQLite if available and all chains are done
  if (typeof window !== 'undefined' && window.db?.saveLessonProgress && isAllChainsDone) {
    window.db
      .saveLessonProgress(lessonId, true, data.lessons[lessonId].quizScore || score)
      .catch((err) => console.warn('SQLite progress save error in chain:', err));
  }

  return data;
}

/**
 * Retrieves the quiz chains progress dictionary for a given lesson.
 */
export function getLessonChainProgress(lessonId, progData) {
  const data = progData || getStoredProgression();
  return data.lessons?.[lessonId]?.chains || {};
}

/**
 * Computes completion statistics ({ completed, total, percent }) for a JLPT level.
 */
export function getLevelCompletionStats(level = 'N5', progData = null) {
  const data = progData || getStoredProgression();
  const ids =
    level === 'N3'
      ? N3_PREREQUISITE_IDS
      : level === 'N4'
      ? N4_PREREQUISITE_IDS
      : N5_PREREQUISITE_IDS;
  const total = ids.length;
  const completed = ids.filter((id) => isLessonCompleted(id, data)).length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { completed, total, percent };
}



