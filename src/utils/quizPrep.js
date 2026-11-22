/**
 * Shared client-side quiz preparation helpers.
 * Ensures immutable per-attempt randomization of answer options and word-bank chips
 * as well as consistent grading/formatting across quiz modes.
 */

export function shuffleArray(items) {
  const arr = Array.isArray(items) ? [...items] : [];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function resolveWordBankTokens(question) {
  if (!question || !Array.isArray(question.correctOrder)) return [];
  const chips = Array.isArray(question.chips) ? question.chips : [];
  return question.correctOrder
    .map((item) => (typeof item === 'number' ? chips[item] : item))
    .filter((token) => typeof token === 'string' && token.length > 0);
}

export function getWordBankCorrectAnswer(question) {
  if (!question) {
    return { normalized: '', display: '', expectedTokens: [] };
  }
  const tokens = resolveWordBankTokens(question);
  const rawSentence =
    typeof question.correctAnswerSentence === 'string' && question.correctAnswerSentence.trim().length > 0
      ? question.correctAnswerSentence.trim()
      : '';

  const tokenDisplay = tokens.join(' ').trim();
  const tokenNormalized = tokens.join('').replace(/\s+/g, '');
  const sentenceNormalized = rawSentence.replace(/\s+/g, '');

  const normalized = sentenceNormalized || tokenNormalized;
  const display = tokenDisplay || rawSentence || (typeof question.answer === 'string' ? question.answer : '');

  return {
    normalized,
    display,
    expectedTokens: tokens,
  };
}

export function resolveQuestionAudioText(question) {
  if (!question) return '';
  return question.audioText || question.question || question.prompt || '';
}

export function extractOptionDisplay(opt, romajiOpt) {
  let mainText = opt;
  let inlineRomaji = null;
  const parenMatch =
    typeof opt === 'string'
      ? opt.match(/^(.*?)\s*[\(（]([a-zA-Z\s,.'~?!\-–—/]+)[\)）]$/)
      : null;

  if (parenMatch) {
    const candidateMain = parenMatch[1].trim();
    if (/[\u3040-\u30ff\u4e00-\u9faf]/.test(candidateMain)) {
      mainText = candidateMain;
      inlineRomaji = parenMatch[2].trim();
    }
  }

  const romajiText =
    inlineRomaji || (romajiOpt && romajiOpt !== opt ? romajiOpt : null);

  return { mainText, romajiText };
}

export function prepareQuestionForSession(question) {
  if (!question || typeof question !== 'object') return null;

  const prepared = { ...question };

  if (
    Array.isArray(question.options) &&
    question.options.length > 1 &&
    typeof question.correctAnswer === 'number' &&
    question.correctAnswer >= 0 &&
    question.correctAnswer < question.options.length
  ) {
    const hasPositionalOption = question.options.some(
      (opt) =>
        typeof opt === 'string' &&
        /\b(all|none|both|neither)\s+of\s+the\s+above\b|\bboth\s+[a-d]\s+and\s+[a-d]\b/i.test(opt)
    );

    if (!hasPositionalOption) {
      const order = shuffleArray(question.options.map((_, idx) => idx));
      prepared.options = order.map((idx) => question.options[idx]);
      if (
        Array.isArray(question.romajiOptions) &&
        question.romajiOptions.length === question.options.length
      ) {
        prepared.romajiOptions = order.map((idx) => question.romajiOptions[idx]);
      }
      prepared.correctAnswer = order.indexOf(question.correctAnswer);
    } else {
      prepared.options = [...question.options];
      if (Array.isArray(question.romajiOptions)) {
        prepared.romajiOptions = [...question.romajiOptions];
      }
    }
  } else if (Array.isArray(question.options)) {
    prepared.options = [...question.options];
    if (Array.isArray(question.romajiOptions)) {
      prepared.romajiOptions = [...question.romajiOptions];
    }
  }

  if (question.type === 'word-bank' && Array.isArray(question.chips)) {
    // Convert any numeric index references in correctOrder to chip strings BEFORE shuffling chips
    const resolvedTokens = resolveWordBankTokens(question);
    if (resolvedTokens.length > 0) {
      prepared.correctOrder = resolvedTokens;
    }

    if (question.chips.length > 1) {
      const { normalized: expectedNormalized } = getWordBankCorrectAnswer({
        ...question,
        correctOrder: resolvedTokens.length > 0 ? resolvedTokens : question.correctOrder,
      });
      const distinctCount = new Set(question.chips).size;
      let shuffled = shuffleArray(question.chips);

      if (distinctCount > 1 && expectedNormalized) {
        let attempts = 0;
        while (shuffled.join('').replace(/\s+/g, '') === expectedNormalized && attempts < 10) {
          shuffled = shuffleArray(question.chips);
          attempts++;
        }
      }
      prepared.chips = shuffled;
    } else {
      prepared.chips = [...question.chips];
    }
  }

  return prepared;
}

export function prepareQuizQuestions(questions) {
  if (!Array.isArray(questions)) return [];
  return questions.map(prepareQuestionForSession).filter(Boolean);
}
