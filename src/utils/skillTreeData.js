/**
 * Hirakanjee Thematic Skill Tree & Parallel Learning Tracks
 * Organizes JLPT curriculum into parallel modular tracks instead of a single linear bottleneck.
 */

export const N5_THEMATIC_TRACKS = [
  {
    id: 'track-foundations',
    name: 'Grammar Foundations',
    icon: '🏛️',
    description: 'Core sentence architecture, pronouns, question words, and demonstratives.',
    color: '#3b82f6',
    prereqTrackId: null, // Always available
    lessonIds: [
      'basic-structure',
      'japanese-pronouns',
      'temporal-words',
      'directions-vocabulary',
      'question-words',
      'frequency-words',
      'demonstratives-kore-sore-are',
      'contrast-but-words',
      'choice-or-words',
    ],
  },
  {
    id: 'track-numbers-time',
    name: 'Numbers & Counters',
    icon: '⏱️',
    description: 'Number systems up to 100,000, clock time, and calendar dates.',
    color: '#06b6d4',
    prereqTrackId: 'track-foundations',
    lessonIds: [
      'numbers-1-100000',
      'telling-time',
      'calendar-dates',
    ],
  },
  {
    id: 'track-adjectives',
    name: 'Adjectives & Descriptors',
    icon: '🎨',
    description: 'I-adjectives, Na-adjectives, degree words, antonyms, and conjugations.',
    color: '#ec4899',
    prereqTrackId: 'track-foundations',
    lessonIds: [
      'adj-list',
      'adj-degree-words',
      'adj-levels-antonyms',
      'adj-conjugations',
    ],
  },
  {
    id: 'track-verbs',
    name: 'Verbs & Conjugations',
    icon: '⚡',
    description: 'Movement, existence, 40 core masu verbs, Te-form, and plain forms.',
    color: '#f59e0b',
    prereqTrackId: 'track-foundations',
    lessonIds: [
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
    ],
  },
  {
    id: 'track-particles',
    name: 'Essential Particles',
    icon: '🔗',
    description: 'Subject/topic markers (は vs が), locations, directions, and time limits.',
    color: '#8b5cf6',
    prereqTrackId: 'track-foundations',
    lessonIds: [
      'part-wa-ga',
      'part-essential-15',
      'part-de-vs-ni',
      'part-ni-vs-to-aimasu',
      'part-made-vs-made-ni',
    ],
  },
  {
    id: 'track-vocabulary',
    name: 'Daily Vocabulary',
    icon: '📚',
    description: 'Core 802 JLPT words, family terminology, and weather expressions.',
    color: '#10b981',
    prereqTrackId: 'track-foundations',
    lessonIds: [
      'vocab-802-core',
      'vocab-family',
      'vocab-seasons-weather',
    ],
  },
  {
    id: 'track-special-topics',
    name: 'Social Japanese & Nuance',
    icon: '🌟',
    description: 'Expressing opinions (sou omoimasu), polite compliments, apologies, and symbols.',
    color: '#e11d48',
    prereqTrackId: 'track-foundations',
    lessonIds: [
      'special-fractions',
      'special-quiz-symbols',
      'special-sou-omoimasu',
      'special-honorifics',
      'special-compliments',
      'special-sorry-late',
    ],
  },
  {
    id: 'track-kanji-listening',
    name: 'Kanji & Audio Labs',
    icon: '🎧',
    description: 'Foundational N5 Kanji mastery checklist and native audio comprehension.',
    color: '#ea580c',
    prereqTrackId: 'track-foundations',
    lessonIds: [
      'kanji-n5-mastery',
      'listening-n5-mastery',
    ],
  },
];

export const N4_THEMATIC_TRACKS = [
  {
    id: 'track-n4-grammar',
    name: 'Complex Grammar & Nuance',
    icon: '🧩',
    description: 'Conditionals, giving/receiving, passive, causative, and polite speech.',
    color: '#3b82f6',
    prereqTrackId: null,
    lessonIds: [
      'te-agemasu-moraimasu-kuremasu', 'n-desu', 'node-nde', 'noni', 'mou-mada',
      'have-to-obligation', 'hazu', 'appearance-forms', 'purpose-forms',
      'tara-conditional', 'ba-conditional', 'to-conditional', 'nara-conditional',
      'passive-ukemi', 'causative-shieki', 'keigo-polite', 'koso-particle',
    ],
  },
  {
    id: 'track-n4-verbs-adj',
    name: 'N4 Verbs & Adjectives',
    icon: '⚡',
    description: 'Potential forms, volitional forms, compound verbs, and 120 N4 adjectives.',
    color: '#f59e0b',
    prereqTrackId: null,
    lessonIds: [
      'potential-form', 'volitional-form', 'verb-plus-verb',
      'transitive-intransitive', 'verbs-346-plain-forms',
      'adjectives-n4-120',
    ],
  },
  {
    id: 'track-n4-kanji-listening',
    name: 'N4 Kanji & Audio Drills',
    icon: '🎧',
    description: 'Kanji quizzes and graduated listening comprehension modules.',
    color: '#06b6d4',
    prereqTrackId: null,
    lessonIds: [
      'n4-kanji-quiz-100', 'n4-kanji-quiz-150-mobile',
      'n4-kanji-quiz-34-days-email', 'n4-kanji-videos-flashcards-youtube',
      'n4-listening-01-10', 'n4-listening-11-20', 'n4-listening-21-30',
      'n4-listening-31-40', 'n4-listening-41-50',
    ],
  },
  {
    id: 'track-n4-practice',
    name: 'High-Frequency Practice Topics',
    icon: '🎯',
    description: 'Targeted sentence patterns, uncertainty, opinions, and sequence clauses.',
    color: '#10b981',
    prereqTrackId: null,
    lessonIds: [
      'n4-indefinite-pronouns', 'n4-node-cause', 'n4-koto-ga-dekimasu',
      'n4-volitional-applications', 'n4-dake-shika-mo', 'n4-noni-contrast',
      'n4-mae-ni-sequence', 'n4-adjective-connective', 'n4-modifying-noun',
      'n4-ni-shimasu-decisions', 'n4-ka-dou-ka-uncertainty',
      'n4-to-omoimasu-opinions', 'n4-tara-when-sequence', 'n4-tara-if-conditional',
    ],
  },
];

export const N3_THEMATIC_TRACKS = [
  {
    id: 'track-n3-grammar',
    name: 'Intermediate Grammar Nuances',
    icon: '📖',
    description: '16 core N3 patterns including wake family, causation, and modal nuance.',
    color: '#8b5cf6',
    prereqTrackId: null,
    lessonIds: [
      'n3-grammar-time-opportunity', 'n3-grammar-cause-consequence',
      'n3-grammar-substitution-contrast', 'n3-grammar-tendencies-impressions',
      'n3-grammar-limitation-emphasis', 'n3-grammar-nominalization-rules',
      'n3-grammar-degree-extent', 'n3-grammar-topic-reference',
      'n3-grammar-wake-family', 'n3-grammar-obligation-imperative',
      'n3-grammar-expectation-belief', 'n3-grammar-passive-causative',
      'n3-grammar-moment-and-state', 'n3-grammar-change-and-habit',
      'n3-grammar-scope-and-inclusion', 'n3-grammar-concession-and-despite',
    ],
  },
  {
    id: 'track-n3-drills-kanji',
    name: 'Kanji, Drills & Strategy',
    icon: '🏆',
    description: 'Kanji speed quizzes, skill-building problem sets, and study roadmap.',
    color: '#f59e0b',
    prereqTrackId: null,
    lessonIds: [
      'n3-kanji-quiz-vol1-youtube', 'n3-kanji-quiz-vol2-youtube',
      'n3-kanji-quiz-vol3-youtube', 'n3-kanji-quiz-vol4-youtube',
      'n3-kanji-150-speed-challenge-youtube',
      'n3-grammar-drills-set-a', 'n3-grammar-drills-set-b',
      'n3-grammar-drills-set-c', 'n3-grammar-drills-set-d',
      'n3-study-plan-timeline',
    ],
  },
];

export function getTracksForLevel(level = 'N5') {
  if (level === 'N3') return N3_THEMATIC_TRACKS;
  if (level === 'N4') return N4_THEMATIC_TRACKS;
  return N5_THEMATIC_TRACKS;
}
