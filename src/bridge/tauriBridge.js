import { invoke } from '@tauri-apps/api/core';
import { openUrl } from '@tauri-apps/plugin-opener';

const ALLOWED_EXTERNAL_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'youtu.be',
  'www.youtube-nocookie.com',
]);

/**
 * Installs `window.db` and `window.ai` backed by Tauri v2 Rust commands
 * when running inside the Tauri desktop runtime.
 */
export function installTauriBridge() {
  if (typeof window === 'undefined' || !window.__TAURI_INTERNALS__) {
    return;
  }

  window.db = {
    getMastery: (hiragana) => invoke('db_get_mastery', { hiragana }),
    setMastery: (hiragana, mastery) => invoke('db_set_mastery', { hiragana, mastery: Number(mastery) || 0 }),
    recordReview: (script, char, score) =>
      invoke('db_record_review', { script: script ?? 'hiragana', char, score: Number(score) || 0 }),
    getSRSQueue: (limit) => invoke('db_get_srs_queue', { limit: limit ?? null }),
    getStats: () => invoke('db_get_stats'),
    getStreakHistory: () => invoke('db_get_streak_history'),
    getWeakCharacters: (limit) => invoke('db_get_weak_characters', { limit: limit ?? null }),
    getSettings: () => invoke('db_get_settings'),
    saveSetting: (key, value) => {
      if (value === undefined) {
        return Promise.reject(new Error('Setting value cannot be undefined'));
      }
      return invoke('db_save_setting', { key, value });
    },
    getLessonProgress: () => invoke('db_get_lesson_progress'),
    saveLessonProgress: (lessonId, completed = true, quizScore = 0) =>
      invoke('db_save_lesson_progress', {
        lessonId,
        completed: Boolean(completed),
        quizScore: Number.isFinite(Number(quizScore)) ? Number(quizScore) : 0,
      }),
    getScriptMastery: (script) => invoke('db_get_script_mastery', { script: script ?? 'kanji' }),
    setCharLearned: (script, char, isLearned = true) =>
      invoke('db_set_char_learned', {
        script: script ?? 'hiragana',
        char,
        isLearned: Boolean(isLearned),
      }),
    resetAllProgress: () => invoke('db_reset_all_progress'),
  };

  window.ai = {
    gradeImage: (dataUrl, targetChar, script) =>
      invoke('ai_grade_image', {
        dataUrl,
        targetChar: targetChar ?? null,
        script: script ?? null,
      }),
    getStatus: () => invoke('ai_get_status'),
    checkSentence: (sentence, targetLevel) =>
      invoke('ai_check_sentence', { sentence, targetLevel: targetLevel ?? null }),
    explainMistake: (data) => invoke('ai_explain_mistake', { data: data ?? {} }),
    chat: (data) => invoke('ai_chat', { data: data ?? {} }),
    generateLessonQuiz: (data) => invoke('ai_generate_lesson_quiz', { data: data ?? {} }),
  };

  // Route allowlisted external target="_blank" links through Tauri's system browser opener
  window.addEventListener(
    'click',
    (e) => {
      const anchor = e.target?.closest?.('a[href]');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || !href.startsWith('https://')) return;
      try {
        const parsed = new URL(href);
        if (ALLOWED_EXTERNAL_HOSTS.has(parsed.hostname.toLowerCase())) {
          e.preventDefault();
          openUrl(parsed.toString()).catch(() => {});
        }
      } catch {
        // Ignore malformed URLs
      }
    },
    { capture: true }
  );
}
