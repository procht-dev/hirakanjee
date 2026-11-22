/**
 * Hirakanjee Mistake Bank & Ghost Reviews
 * Records questions and characters answered incorrectly for targeted spaced repetition drills.
 */

const STORAGE_KEY = 'hirakanjee_mistake_bank_v1';

function hashString(str) {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

export function getMistakeBank() {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.warn('Failed to parse mistake bank:', e);
  }
  return [];
}

export function saveMistakeBank(bank) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bank));
    if (typeof window !== 'undefined' && window.db?.saveSetting) {
      window.db.saveSetting('mistake_bank', bank).catch(() => {});
    }
    if (typeof window !== 'undefined' && window.dispatchEvent) {
      window.dispatchEvent(new CustomEvent('hirakanjee_mistake_bank_updated', { detail: bank }));
    }
  } catch (e) {
    console.warn('Failed to save mistake bank:', e);
  }
}

/**
 * Registers an incorrect attempt into the learner's Mistake Bank.
 */
export function recordMistake({
  id,
  type = 'grammar',
  prompt,
  question,
  options = [],
  correctAnswer,
  explanation = '',
  lessonId = '',
}) {
  const bank = getMistakeBank();
  const signature = `${lessonId || ''}|${prompt || ''}|${question || ''}|${correctAnswer || ''}`;
  const itemId = id || `${lessonId || 'item'}-${hashString(signature)}`;

  const existingIdx = bank.findIndex((m) => m.id === itemId);

  if (existingIdx !== -1) {
    bank[existingIdx].mistakeCount = (bank[existingIdx].mistakeCount || 1) + 1;
    bank[existingIdx].consecutiveCorrect = 0;
    bank[existingIdx].lastMissedAt = new Date().toISOString();
  } else {
    bank.push({
      id: itemId,
      type,
      prompt: prompt || 'Identify the correct Japanese form:',
      question: question || '',
      options,
      correctAnswer,
      explanation,
      lessonId,
      mistakeCount: 1,
      consecutiveCorrect: 0,
      addedAt: new Date().toISOString(),
      lastMissedAt: new Date().toISOString(),
    });
  }

  saveMistakeBank(bank);
  return bank;
}

/**
 * Records a drill attempt for a mistake bank card.
 * If answered correctly twice in a row, the card is cleared (ghost defeated!).
 */
export function recordMistakeReview(mistakeId, wasCorrect) {
  let bank = getMistakeBank();
  const idx = bank.findIndex((m) => m.id === mistakeId);
  if (idx === -1) return bank;

  if (wasCorrect) {
    bank[idx].consecutiveCorrect = (bank[idx].consecutiveCorrect || 0) + 1;
    // Cleared after 2 consecutive correct answers!
    if (bank[idx].consecutiveCorrect >= 2) {
      bank = bank.filter((m) => m.id !== mistakeId);
    }
  } else {
    bank[idx].consecutiveCorrect = 0;
    bank[idx].mistakeCount = (bank[idx].mistakeCount || 1) + 1;
    bank[idx].lastMissedAt = new Date().toISOString();
  }

  saveMistakeBank(bank);
  return bank;
}

export function syncDbMistakeBank(dbBank) {
  if (!Array.isArray(dbBank)) return getMistakeBank();
  const current = getMistakeBank();
  if (dbBank.length === 0) return current;

  const byId = new Map();
  current.forEach((item) => {
    if (item && item.id) byId.set(item.id, item);
  });

  let changed = false;
  dbBank.forEach((item) => {
    if (item && item.id && !byId.has(item.id)) {
      byId.set(item.id, item);
      changed = true;
    }
  });

  if (!changed) return current;

  const merged = Array.from(byId.values());
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      if (typeof window !== 'undefined' && window.dispatchEvent) {
        window.dispatchEvent(new CustomEvent('hirakanjee_mistake_bank_updated', { detail: merged }));
      }
    } catch (e) {}
  }
  return merged;
}

export function clearMistakeBank() {
  saveMistakeBank([]);
  return [];
}
