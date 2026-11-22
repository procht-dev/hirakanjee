/**
 * AI Service Module
 * Handles communication with local llama-server via Electron IPC (window.ai)
 * or direct fallback parsing when server is starting up.
 */

import { AI_CONFIG } from '../config/aiConfig.js';
import { getLearningQuizForLesson } from '../data/n5/learningQuizEngine.js';
import aiJsonUtils from '../utils/aiJson.cjs';

const { sanitizeAiField } = aiJsonUtils;

function withTimeout(promise, timeoutMs, message) {
  let timerId = null;
  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => reject(new Error(message)), timeoutMs);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timerId !== null) {
      clearTimeout(timerId);
    }
  });
}

export const aiService = {
  /**
   * Check status of local AI inference server
   */
  async getStatus() {
    try {
      if (window.ai && typeof window.ai.getStatus === 'function') {
        return await window.ai.getStatus();
      }
      return {
        isAvailable: false,
        isRunning: false,
        modelName: AI_CONFIG.modelName,
        message: 'IPC window.ai.getStatus not available',
      };
    } catch (err) {
      console.warn('AI status check failed:', err);
      return {
        isAvailable: false,
        isRunning: false,
        modelName: AI_CONFIG.modelName,
        message: err.message,
      };
    }
  },

  /**
   * Feature 1: Analyze Japanese Sentence
   * Breaks down grammar, particles, politeness, and suggests native alternatives.
   */
  async checkSentence(sentence, targetLevel = 'N5') {
    if (!sentence || !sentence.trim()) {
      throw new Error('Please enter a Japanese sentence to analyze.');
    }

    const cleanInput = sentence.trim();

    try {
      if (window.ai && typeof window.ai.checkSentence === 'function') {
        const result = await withTimeout(
          window.ai.checkSentence(cleanInput, targetLevel),
          14000,
          'AI sentence check timeout'
        );
        if (result && !result.error) {
          return result;
        }
      }
    } catch (err) {
      console.warn('Local LLM inference call error, using heuristic fallback:', err);
    }

    // Heuristic rule-based fallback if model is warming up or loading
    return generateFallbackAnalysis(cleanInput, targetLevel);
  },

  /**
   * Feature 2 (Placeholder): Ask AI Coach about a Quiz Mistake
   * Can be modified or expanded in future iterations.
   */
  async explainQuizMistake({ prompt, selectedOption, correctOption, explanation, category }) {
    try {
      if (window.ai && typeof window.ai.explainMistake === 'function') {
        const result = await withTimeout(
          window.ai.explainMistake({
            prompt: sanitizeAiField(prompt),
            selectedOption: sanitizeAiField(selectedOption),
            correctOption: sanitizeAiField(correctOption),
            explanation: sanitizeAiField(explanation),
            category: sanitizeAiField(category),
          }),
          14000,
          'AI explain timeout'
        );

        if (result && !result.error && result.explanation) {
          return {
            title: sanitizeAiField(result.title) || 'AI Coach Breakdown',
            explanation: sanitizeAiField(result.explanation),
            tip: sanitizeAiField(result.tip) || `Keep in mind: "${sanitizeAiField(correctOption)}" is the standard form.`,
            nextStep: sanitizeAiField(result.nextStep) || 'Practice pronouncing the sentence out loud to solidify the pattern.',
          };
        }
      }
    } catch (err) {
      console.warn('LLM mistake explanation fallback:', err.message);
    }

    // High-quality pedagogical fallback response
    const cleanSel = sanitizeAiField(selectedOption);
    const cleanCorr = sanitizeAiField(correctOption);
    const cleanExpl = sanitizeAiField(explanation);

    const isPronunciation = (category || '').toLowerCase().includes('pronunciation') || (prompt || '').toLowerCase().includes('pronunciation');

    let dynamicExplanation = cleanExpl;
    if (!dynamicExplanation || dynamicExplanation.includes('corresponds to')) {
      if (isPronunciation) {
        dynamicExplanation = `"${cleanCorr}" is the accurate reading for this item. ${cleanSel ? `"${cleanSel}" uses a different sound change or pitch accent.` : 'Remember to watch for irregular rendaku shifts.'}`;
      } else {
        dynamicExplanation = `"${cleanCorr}" correctly expresses this meaning in natural Japanese. ${cleanSel ? `"${cleanSel}" does not fit the target context or grammatical marker required here.` : ''}`;
      }
    }

    const dynamicTip = isPronunciation
      ? `Pay attention to double consonants (っ) and voiced marks (゛/゜) which frequently shift sound values in counting and compound words.`
      : `Look at the surrounding particles and grammatical structure. In Japanese, particles determine the role of each word in the sentence.`;

    return {
      title: 'AI Coach Breakdown',
      verdict: `You selected "${cleanSel || 'No answer'}", but the correct answer is "${cleanCorr}".`,
      explanation: dynamicExplanation,
      tip: dynamicTip,
      nextStep: 'Try repeating the correct phrase aloud twice to build automatic recall.',
      isFallback: true,
    };
  },

  /**
   * Feature 3 (Placeholder): Send Chat Message for Conversational Practice Drawer
   * Can be modified or expanded in future iterations.
   */
  async sendChatMessage({ scenarioId, history = [], userMessage }) {
    try {
      if (window.ai && typeof window.ai.chat === 'function') {
        const result = await withTimeout(
          window.ai.chat({
            scenarioId,
            history,
            userMessage,
          }),
          14000,
          'AI chat timeout'
        );
        if (result && !result.error) {
          return result;
        }
      }
    } catch (err) {
      console.warn('LLM chat fallback:', err);
    }

    // Structured placeholder conversation response
    const scenario = AI_CONFIG.conversationScenarios.find((s) => s.id === scenarioId);
    return {
      role: 'assistant',
      speaker: scenario?.partnerRole || 'Japanese Partner',
      content: `はい、分かりました！「${userMessage}」ですね。かしこまりました。(Yes, understood! "${userMessage}". Certainly.)`,
      feedback: null,
      isPlaceholder: true,
    };
  },

  /**
   * Feature 4: Generate Dynamic AI Practice Quiz
   * Queries local SLM (Qwen 2.5 1.5B) for brand-new questions on the lesson,
   * with automatic instant combinatorial generator fallback.
   */
  async generateLessonQuiz(lesson, count = 8) {
    if (!lesson) return [];

    try {
      if (window.ai && typeof window.ai.generateLessonQuiz === 'function') {
        const payload = {
          id: lesson.id,
          title: lesson.title,
          shortTitle: lesson.shortTitle,
          subtitle: lesson.subtitle,
          rules: lesson.rules || [],
          tables: lesson.tables || [],
          examples: lesson.examples || lesson.sections?.[0]?.examples || [],
          level: lesson.level || 'N5',
          count,
        };

        const result = await withTimeout(
          window.ai.generateLessonQuiz(payload),
          16000,
          'AI quiz gen timeout'
        );

        const minRequired = Math.min(3, Math.max(1, Math.trunc(Number(count) || 8)));
        if (Array.isArray(result) && result.length >= minRequired) {
          return result.map((q, idx) => ({
            ...q,
            instanceId: `${lesson.id}-ai-${idx}-${Date.now()}`,
            category: q.category || 'ai-generated',
            categoryLabel: 'AI Dynamic Practice',
          }));
        }
      }
    } catch (err) {
      console.info('[aiService] Using instant combinatorial quiz generator fallback:', err.message);
    }

    // Dynamic combinatorial fallback: generates fresh permutations from lesson tables & rules
    return getLearningQuizForLesson(lesson, count);
  },
};

/**
 * Rule-based pedagogical heuristic parser when the local SLM is inactive or warming up.
 */
export function generateFallbackAnalysis(input, targetLevel = 'N5') {
  const clean = typeof input === 'string' ? input.trim() : '';
  const hasJapanese = /[\u3040-\u309f\u30a0-\u30ff\u4e00-\u9fff]/.test(clean);

  if (!hasJapanese) {
    return {
      original: clean,
      score: 15,
      overallVerdict: 'No Japanese Script Detected (Heuristic Check)',
      politenessLevel: 'Unknown (Non-Japanese Input)',
      targetLevel,
      particles: [],
      grammarPoints: [],
      corrections: [
        'Please write your sentence in Hiragana, Katakana, or Kanji so particles and conjugations can be checked accurately.',
      ],
      nativeAlternative: '',
      encouragement: 'Try typing using a Japanese IME or click one of the preset sentences above to test.',
      isFallback: true,
    };
  }

  // Known particles with boundary-aware matching to avoid kana substring false positives
  // (e.g. おはよう, かきます, ねこ, ともだち).
  const nounPrev = '(?:[\\u4e00-\\u9fff\\u3400-\\u4dbf\\u3005\\u30a0-\\u30ff0-9A-Za-z]|これ|それ|あれ|どれ|ここ|そこ|あそこ|どこ|わたし|あなた|かれ|かのじょ|みんな|ともだち|がっこう|えき|うち|いえ|にほん|きょう|あした|きのう|まいにち|だれ|なに|いつ)';
  const particles = [
    {
      p: 'は',
      romaji: 'wa',
      role: 'Topic Marker',
      desc: 'Identifies the overarching topic of the sentence.',
      pattern: new RegExp(`(?:${nounPrev}|に|で|と|も|から|まで)は(?![いよ])`),
    },
    {
      p: 'が',
      romaji: 'ga',
      role: 'Subject / Identifier Marker',
      desc: 'Emphasizes the specific subject or target of like/need.',
      pattern: new RegExp(`${nounPrev}が`),
    },
    {
      p: 'を',
      romaji: 'o',
      role: 'Direct Object Marker',
      desc: 'Marks the item directly receiving the action of the verb.',
      pattern: /を/,
    },
    {
      p: 'に',
      romaji: 'ni',
      role: 'Target / Specific Time / Destination',
      desc: 'Indicates specific time, arrival point, or indirect object.',
      pattern: new RegExp(`${nounPrev}に(?![ほく])`),
    },
    {
      p: 'で',
      romaji: 'de',
      role: 'Location of Action / Means / Tool',
      desc: 'Marks where an action occurs, or the method used.',
      pattern: new RegExp(`${nounPrev}で(?!す|した|しょう|は)`),
    },
    {
      p: 'へ',
      romaji: 'e',
      role: 'Directional Marker',
      desc: 'Points in the direction of movement (towards a place).',
      pattern: new RegExp(`${nounPrev}へ`),
    },
    {
      p: 'と',
      romaji: 'to',
      role: 'Accompaniment / Complete Listing ("and", "with")',
      desc: 'Connects nouns exhaustively or indicates accompaniment.',
      pattern: new RegExp(`${nounPrev}と(?!もだち)`),
    },
    {
      p: 'も',
      romaji: 'mo',
      role: 'Inclusion ("also", "too")',
      desc: 'Replaces は or を to indicate similar inclusion.',
      pattern: new RegExp(`${nounPrev}も`),
    },
    {
      p: 'から',
      romaji: 'kara',
      role: 'Starting Point / Reason',
      desc: 'Marks the starting time/place or states a reason ("because").',
      pattern: new RegExp(`(?:${nounPrev}|です|ます|だ|た|ない)から(?!だ)`),
    },
    {
      p: 'まで',
      romaji: 'made',
      role: 'Endpoint ("until", "up to")',
      desc: 'Marks the boundary time or destination limit.',
      pattern: new RegExp(`${nounPrev}まで`),
    },
    {
      p: 'ので',
      romaji: 'node',
      role: 'Polite Reason / Cause ("because", "since")',
      desc: 'Gives an objective, polite explanation.',
      pattern: /(?:です|ます|だ|た|ない|な|[ぁ-ん一-龯])ので/,
    },
    {
      p: 'か',
      romaji: 'ka',
      role: 'Question Marker',
      desc: 'Turns the statement into a polite inquiry at the end.',
      pattern: /(?:(?:です|ます|でした|ました|ません|ませんでした|でしょう|ない|たい|だ)か(?:ね|よ)?|[\u3040-\u309f\u30a0-\u30ff\u4e00-\u9fff]か[？?!]+)[。！？?!]*$/,
    },
    {
      p: 'ね',
      romaji: 'ne',
      role: 'Agreement Seeker ("isn\'t it?")',
      desc: 'Invites shared confirmation from the listener.',
      pattern: /(?:です|ます|でした|ました|ません|ませんでした|でしょう|だ|ない|たい|いい|よい|よ|わ|そう)ね[。！？?!]*$/,
    },
    {
      p: 'よ',
      romaji: 'yo',
      role: 'Information Provider ("you know")',
      desc: 'Asserts new information emphatically.',
      pattern: /(?:です|ます|でした|ました|ません|ませんでした|でしょう|だ|ない|たい|いい|よい|わ|の)よ(?:ね)?[。！？?!]*$/,
    },
  ];

  const foundParticles = [];
  particles.forEach((item) => {
    if (item.pattern.test(clean)) {
      foundParticles.push({
        particle: item.p,
        romaji: item.romaji,
        role: item.role,
        note: item.desc,
        usageCorrect: true,
      });
    }
  });

  // Politeness check
  let politeness = 'Casual / Incomplete Fragment';
  let hasPredicateEnding = false;
  if (/(?:です|でした|でしょう|ではありません|じゃありません)[。！？?!]?$/.test(clean)) {
    politeness = 'Polite (丁寧語 - Desu Copula)';
    hasPredicateEnding = true;
  } else if (/(?:ます|ました|ません|ませんでした|ましょう)[。！？?!]?$/.test(clean)) {
    politeness = 'Polite (丁寧語 - Masu Verb)';
    hasPredicateEnding = true;
  } else if (clean.includes('ございます') || clean.includes('いらっしゃい')) {
    politeness = 'Honorific / Humble (敬語 - Keigo)';
    hasPredicateEnding = true;
  } else if (/(?:だ|った|ない|なかった|たい|る|く|す|つ|ぬ|ぶ|む|う)[。！？?!]?$/.test(clean)) {
    politeness = 'Casual / Plain Form (普通形)';
    hasPredicateEnding = true;
  }

  const corrections = [];
  let suggestedRewrite = clean;

  // Common beginner grammar checks (high precision to avoid false positives on Na-adjectives ending in い)
  const iAdjDeshitaMatch = clean.match(
    /(おいしい|たのしい|うれしい|かなしい|あつい|さむい|すずしい|あたたかい|たかい|やすい|ながい|みじかい|おおきい|ちいさい|あたらしい|ふるい|おもしろい|つまらない|いそがしい|むずかしい|やさしい|はやい|おそい|すごい|わるい|いたい|ねむい|こわい|かわいい|いい|よい)でした/
  );
  if (iAdjDeshitaMatch) {
    const word = iAdjDeshitaMatch[1];
    const pastAdj = word === 'いい' || word === 'よい' ? 'よかったです' : `${word.slice(0, -1)}かったです`;
    corrections.push(
      `い-adjectives do not conjugate to past tense with 「でした」. Change 「${word}でした」 to 「${pastAdj}」.`
    );
    suggestedRewrite = suggestedRewrite.replace(`${word}でした`, pastAdj);
  }

  if (/[ぁ-んァ-ヶ一-龯]+を(?:好き|すき|嫌い|きらい|上手|じょうず|下手|へた)/.test(clean)) {
    corrections.push(
      'Adjectives describing preference or skill (好き, 嫌い, 上手, 下手) normally take 「が」 instead of 「を」.'
    );
    suggestedRewrite = suggestedRewrite.replace(/を(好き|すき|嫌い|きらい|上手|じょうず|下手|へた)/, 'が$1');
  }

  if (/(をが|がを|にを|をに|へを|をへ)/.test(clean)) {
    corrections.push('Check adjacent particles (such as 「をが」 or 「にを」) — use only one case particle per noun phrase.');
  }

  // Grammar points detected
  const grammarPoints = [];
  if (/(?:たべます|のみます|いきます|します|みます|よみます|かきます|ききます|ます[。！？?!]?$)/.test(clean)) {
    grammarPoints.push({
      point: 'Polite Non-Past Verb (-ます)',
      explanation: 'Used for habitual daily actions or future intentions.',
    });
  }
  if (clean.includes('ました')) {
    grammarPoints.push({
      point: 'Polite Past Verb (-ました)',
      explanation: 'Expresses completed actions in the past.',
    });
  }
  if (clean.includes('ません')) {
    grammarPoints.push({
      point: 'Polite Negative Verb (-ません)',
      explanation: 'Expresses negative actions in the present or future.',
    });
  }
  if (clean.includes('たいです') || clean.includes('たくない')) {
    grammarPoints.push({
      point: 'Desire / Want to Do (-たい)',
      explanation: 'Attaches to the verb stem to express personal desire.',
    });
  }
  if (clean.includes('てください') || clean.includes('ています') || clean.includes('てみます')) {
    grammarPoints.push({
      point: 'Te-form Auxiliary Pattern (～て)',
      explanation: 'Connects the て-form to requests, ongoing states, or trying actions.',
    });
  }
  if (clean.includes('があります') || clean.includes('がいます')) {
    grammarPoints.push({
      point: 'Existence (あります / います)',
      explanation: 'あります is used for inanimate objects, while います is used for living things.',
    });
  }
  if (clean.includes('ことができます') || clean.includes('かもしれません') || clean.includes('でしょう')) {
    grammarPoints.push({
      point: 'Modality / Capability Expression',
      explanation: 'Expresses ability or likelihood/conjecture smoothly.',
    });
  }

  if (grammarPoints.length === 0) {
    grammarPoints.push({
      point: hasPredicateEnding ? 'Basic Predicate Structure' : 'Short Phrase / Fragment',
      explanation: hasPredicateEnding
        ? 'Follows Japanese head-final clause structure.'
        : 'Add a copula (です/だ) or conjugated verb at the end to form a complete sentence.',
    });
  }

  let score = 62;
  if (foundParticles.length >= 1) score += 10;
  if (foundParticles.length >= 2) score += 5;
  if (hasPredicateEnding) score += 10;
  if (clean.length >= 6) score += 5;
  score -= corrections.length * 22;
  score = Math.max(20, Math.min(92, score));

  const overallVerdict =
    corrections.length > 0
      ? 'Grammar Adjustment Suggested (Heuristic)'
      : score >= 82
      ? 'Plausible Japanese Structure (Heuristic)'
      : 'Short Phrase — Expand for Full Check (Heuristic)';

  const encouragement =
    corrections.length > 0
      ? 'Review the suggested correction above—fixing small particle or adjective endings makes your Japanese sound natural immediately.'
      : !hasPredicateEnding
      ? 'Try completing your thought with a polite ending such as 「です」 or 「～ます」.'
      : 'Solid structure based on offline particle and ending rules. Start the local SLM engine anytime for deeper semantic nuance checks.';

  return {
    original: clean,
    score,
    overallVerdict,
    politenessLevel: politeness,
    targetLevel,
    particles: foundParticles,
    grammarPoints,
    corrections,
    nativeAlternative: corrections.length > 0 ? suggestedRewrite : clean,
    encouragement,
    isFallback: true,
  };
}
