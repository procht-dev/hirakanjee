// JLPT N4 Lesson Module
export const lesson = {
  "id": "n4-adjective-connective",
  "number": 8,
  "title": "JLPT N4: Adjective Connective Form (Connecting Adjectives: ～くて／～で)",
  "shortTitle": "形容詞の接続 (～くて／～で)",
  "category": "Adjective Forms",
  "subtitle": "Learn how to connect adjectives smoothly in sentences to make your Japanese sound more natural and fluent.",
  "formula": "い-adj: Drop [い] + くて | な-adj: Replace [な] with [で]",
  "description": "To link two or more adjectives together in a smooth, unified sentence without repeating です or creating disjointed sentences, convert the first adjective into its connective form (Te-form of adjectives).",
  "sections": [
    {
      "title": "1. Connective Rules for Adjectives & Nouns",
      "content": "• い-adjectives: Drop [い] and add [くて]\n  - 安い → 安くて (cheap and...)\n  - 広い → 広くて (spacious and...)\n  - いい (special!) → よくて (good and...)\n  - Negative (～ない): Drop [い] and add [くて] → 高くなくて (not expensive and...)\n\n• な-adjectives & Nouns: Replace [な/だ] with [で]\n  - 親切な → 親切で (kind and...)\n  - 静かな → 静かで (quiet and...)\n  - Negative: 静かじゃなくて / 静かではなくて\n  - Noun + で: 日本人で、大学生です (is Japanese and a university student)\n\n• Contrast Warning: Do NOT connect contradictory qualities (positive + negative) with ～くて/～で! Use ～が / ～けれど instead (✕ この部屋は狭くて、きれいです → ○ この部屋は狭いですが、きれいです).",
      "table": {
        "headers": ["Word Type", "Base Form", "Connective Form", "Example"],
        "rows": [
          ["I-adj (Affirmative)", "広い / いい", "広くて / よくて", "この 部屋は 広くて、 きれいです"],
          ["I-adj (Negative)", "高くない", "高くなくて", "値段が 高くなくて、 おいしいです"],
          ["Na-adj (Affirmative)", "静かな / 元気な", "静かで / 元気で", "この 町は 静かで、 住みやすいです"],
          ["Noun", "学生 / 日本人", "学生で / 日本人で", "田中さんは 親切な 先生で、 人気が あります"]
        ]
      },
      "examples": [
        {
          "jp": "この 部屋は 広くて、 きれいです。",
          "romaji": "Kono heya wa hirokute, kirei desu.",
          "en": "This room is spacious and clean."
        },
        {
          "jp": "あの レストランは 安くて、 おいしいです。",
          "romaji": "Ano resutoran wa yasukute, oishii desu.",
          "en": "That restaurant is cheap and delicious."
        },
        {
          "jp": "彼は いつも 元気で、 おもしろい 人です。",
          "romaji": "Kare wa itsumo genki de, omoshiroi hito desu.",
          "en": "He is always energetic and an interesting person."
        },
        {
          "jp": "この 町は 静かで、 住みやすいです。",
          "romaji": "Kono machi wa shizuka de, sumiyasui desu.",
          "en": "This town is quiet and easy to live in."
        }
      ]
    }
  ],
  "quiz": [
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct connective form: \"This room is spacious and clean.\"",
      "question": "この部屋は＿＿＿、きれいです。",
      "options": [
        "広い",
        "広いくて",
        "広いで",
        "広くて"
      ],
      "correctAnswer": 3,
      "explanation": "広い drops い and adds くて: 広くて.",
      "romaji": "Kono heya wa ___, kirei desu.",
      "romajiOptions": [
        "hiroi",
        "hiroikute",
        "hiroide",
        "hirokute"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct connective form: \"He is always energetic and an interesting person.\"",
      "question": "彼はいつも＿＿＿、おもしろい人です。",
      "options": [
        "元気で",
        "元気くて",
        "元気なで",
        "元気なくて"
      ],
      "correctAnswer": 0,
      "explanation": "元気 is a な-adjective; its connective form is 元気で.",
      "romaji": "Kare wa itsumo ___, omoshiroi hito desu.",
      "romajiOptions": [
        "genki de",
        "genkikute",
        "genki na de",
        "genki nakute"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the irregular connective form of いい (good): \"This café has good coffee and is quiet.\"",
      "question": "この カフェは コーヒーが ＿＿＿、 静かです。",
      "options": [
        "よくて",
        "いくて",
        "いいで",
        "いいくて"
      ],
      "correctAnswer": 0,
      "explanation": "いい conjugates from its stem よい and becomes よくて (good and...).",
      "romaji": "Kono kafe wa koohii ga ___, shizuka desu.",
      "romajiOptions": [
        "yokute",
        "ikute",
        "ii de",
        "iikute"
      ]
    },
    {
      "type": "fill-blank",
      "prompt": "Complete the negative adjective connective (\"not expensive and delicious\"):",
      "sentence": "この 店は 値段が ＿＿＿、 おいしいです。",
      "blankWord": "高くなくて",
      "options": [
        "高くなくて",
        "高いじゃなくて",
        "高くないで",
        "高くて"
      ],
      "correctAnswer": 0,
      "explanation": "Negative i-adjectives (～ない) drop い and add くて: 高くない → 高くなくて.",
      "romaji": "Kono mise wa nedan ga ___, oishii desu."
    },
    {
      "type": "word-bank",
      "prompt": "Build the sentence: \"This town is quiet and easy to live in.\"",
      "chips": [
        "この",
        "町は",
        "静かで、",
        "住みやすいです"
      ],
      "correctOrder": [
        "この",
        "町は",
        "静かで、",
        "住みやすいです"
      ],
      "explanation": "静か (na-adj) connects with で: 静かで、住みやすいです."
    }
  ]
};

export const lessonMeta = {
  "id": "n4-adjective-connective",
  "jlptLevel": "N4",
  "grammarPoints": [
    "形容詞の接続 (～くて／～で)"
  ],
  "generationConfig": {
    "sentenceTemplates": [],
    "vocabularyScope": [
      "n4-practice"
    ],
    "difficulty": "intermediate"
  }
};

export default lesson;
