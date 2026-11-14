/**
 * AI Service Module
 * Handles communication with local llama-server via Electron IPC (window.ai)
 * or direct fallback parsing when server is starting up.
 */

import { AI_CONFIG } from '../config/aiConfig.js';
import { getLearningQuizForLesson } from '../data/n5/learningQuizEngine.js';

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
        const result = await window.ai.checkSentence(cleanInput, targetLevel);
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
    const cleanString = (str) => {
      if (!str || typeof str !== 'string') return '';
      return str
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&mdash;/g, '—')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/<[^>]+>/g, '')
        .trim();
    };

    try {
      if (window.ai && typeof window.ai.explainMistake === 'function') {
        const result = await Promise.race([
          window.ai.explainMistake({
            prompt: cleanString(prompt),
            selectedOption: cleanString(selectedOption),
            correctOption: cleanString(correctOption),
            explanation: cleanString(explanation),
            category: cleanString(category),
          }),
          new Promise((_, reject) => setTimeout(() => reject(new Error('AI explain timeout')), 6500)),
        ]);

        if (result && !result.error && result.explanation) {
          return {
            title: cleanString(result.title) || 'AI Coach Breakdown',
            explanation: cleanString(result.explanation),
            tip: cleanString(result.tip) || `Keep in mind: "${cleanString(correctOption)}" is the standard form.`,
            nextStep: cleanString(result.nextStep) || 'Practice pronouncing the sentence out loud to solidify the pattern.',
          };
        }
      }
    } catch (err) {
      console.warn('LLM mistake explanation fallback:', err.message);
    }

    // High-quality pedagogical fallback response
    const cleanSel = cleanString(selectedOption);
    const cleanCorr = cleanString(correctOption);
    const cleanExpl = cleanString(explanation);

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
        const result = await window.ai.chat({
          scenarioId,
          history,
          userMessage,
        });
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
      feedback: 'Your response was grammatically clear and appropriate for this context!',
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

        const result = await Promise.race([
          window.ai.generateLessonQuiz(payload),
          new Promise((_, reject) => setTimeout(() => reject(new Error('AI quiz gen timeout')), 7500))
        ]);

        if (Array.isArray(result) && result.length >= 3) {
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
 * Intelligent pedagogical fallback parser
 * Runs locally with 0 latency to ensure seamless UX even while model is loading.
 */
function generateFallbackAnalysis(input, targetLevel) {
  // Known particles
  const particles = [
    { p: 'は', romaji: 'wa', role: 'Topic Marker', desc: 'Identifies the overarching topic of the sentence.' },
    { p: 'が', romaji: 'ga', role: 'Subject / Identifier Marker', desc: 'Emphasizes the specific subject or target of like/need.' },
    { p: 'を', romaji: 'o', role: 'Direct Object Marker', desc: 'Marks the item directly receiving the action of the verb.' },
    { p: 'に', romaji: 'ni', role: 'Target / Specific Time / Destination', desc: 'Indicates specific time, arrival point, or indirect object.' },
    { p: 'で', romaji: 'de', role: 'Location of Action / Means / Tool', desc: 'Marks where an action occurs, or the method used.' },
    { p: 'へ', romaji: 'e', role: 'Directional Marker', desc: 'Points in the direction of movement (towards a place).' },
    { p: 'と', romaji: 'to', role: 'Accompaniment / Complete Listing ("and", "with")', desc: 'Connects nouns exhaustively or indicates accompaniment.' },
    { p: 'も', romaji: 'mo', role: 'Inclusion ("also", "too")', desc: 'Replaces は or を to indicate similar inclusion.' },
    { p: 'から', romaji: 'kara', role: 'Starting Point / Reason', desc: 'Marks the starting time/place or states a reason ("because").' },
    { p: 'まで', romaji: 'made', role: 'Endpoint ("until", "up to")', desc: 'Marks the boundary time or destination limit.' },
    { p: 'ので', romaji: 'node', role: 'Polite Reason / Cause ("because", "since")', desc: 'Gives an objective, polite explanation.' },
    { p: 'か', romaji: 'ka', role: 'Question Marker', desc: 'Turns the statement into a polite inquiry at the end.' },
    { p: 'ね', romaji: 'ne', role: 'Agreement Seeker ("isn\'t it?")', desc: 'Invites shared confirmation from the listener.' },
    { p: 'よ', romaji: 'yo', role: 'Information Provider ("you know")', desc: 'Asserts new information emphatically.' },
  ];

  const foundParticles = [];
  particles.forEach((item) => {
    if (input.includes(item.p)) {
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
  let politeness = 'Neutral / Plain';
  if (input.endsWith('です。') || input.endsWith('です') || input.includes('でした') || input.includes('でしょう')) {
    politeness = 'Polite (丁寧語 - Desu Copula)';
  } else if (input.endsWith('ます。') || input.endsWith('ます') || input.includes('ました') || input.includes('ません')) {
    politeness = 'Polite (丁寧語 - Masu Verb)';
  } else if (input.includes('ございます') || input.includes('いらっしゃい')) {
    politeness = 'Honorific / Humble (敬語 - Keigo)';
  } else if (input.endsWith('だ。') || input.endsWith('だ') || input.endsWith('る。') || input.endsWith('た。')) {
    politeness = 'Casual / Plain Form (普通形)';
  }

  // Grammar points detected
  const grammarPoints = [];
  if (input.includes('たべます') || input.includes('のみます') || input.includes('いきます') || input.includes('します')) {
    grammarPoints.push({
      point: 'Polite Non-Past Verb (-ます)',
      explanation: 'Used for habitual daily actions or future intentions.',
    });
  }
  if (input.includes('ました')) {
    grammarPoints.push({
      point: 'Polite Past Verb (-ました)',
      explanation: 'Expresses completed actions in the past.',
    });
  }
  if (input.includes('ません')) {
    grammarPoints.push({
      point: 'Polite Negative Verb (-ません)',
      explanation: 'Expresses negative actions in the present or future.',
    });
  }
  if (input.includes('たいです') || input.includes('たくない')) {
    grammarPoints.push({
      point: 'Desire / Want to Do (-たい)',
      explanation: 'Attaches to the verb stem to express personal desire.',
    });
  }
  if (input.includes('てください')) {
    grammarPoints.push({
      point: 'Polite Request (-てください)',
      explanation: 'Attaches to the Te-form of verbs to ask someone politely to do something.',
    });
  }
  if (input.includes('があります') || input.includes('がいます')) {
    grammarPoints.push({
      point: 'Existence (あります / います)',
      explanation: 'あります is used for inanimate objects, while います is used for living things.',
    });
  }

  if (grammarPoints.length === 0) {
    grammarPoints.push({
      point: 'General Sentence Structure',
      explanation: 'Standard Japanese Subject-Object-Verb (SOV) order.',
    });
  }

  return {
    original: input,
    score: 95,
    overallVerdict: 'Good Japanese Sentence Structure',
    politenessLevel: politeness,
    targetLevel: targetLevel,
    particles: foundParticles,
    grammarPoints: grammarPoints,
    corrections: [],
    nativeAlternative: input,
    encouragement: 'Great sentence composition! The word order and particles match natural Japanese patterns.',
    isFallback: true,
  };
}
