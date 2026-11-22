// JLPT N4 Lesson Module
export const lesson = {
  "id": "n4-to-omoimasu-opinions",
  "number": 12,
  "title": "JLPT N4: ～と思います (Expressing Opinions & Thoughts)",
  "shortTitle": "～と思います (~to omoimasu)",
  "category": "Opinions & Thoughts",
  "subtitle": "Learn to express opinions and thoughts naturally in Japanese with to omoimasu, commonly used in conversations.",
  "formula": "Plain form + と 思います / と 思っています",
  "description": "〜と思います expresses personal opinions, conjectures, and ideas (\"I think that...\"). In Japanese society, stating personal perspectives with と思います softens direct statements, sounding humble, considerate, and culturally appropriate.",
  "sections": [
    {
      "title": "1. Connections to Plain Form & Negative Opinion Nuance",
      "content": "• Verb: できると思います (I think I can do it)\n• I-adj: おもしろいと思います (I think it is interesting)\n• Na-adj: きれい「だ」と思います (I think it is beautiful — MUST keep だ in present affirmative!)\n• Noun: 日曜日「だ」と思います (I think it is Sunday — MUST keep だ in present affirmative!)\n\nNuance Differences:\n• 〜と思います vs. 〜と思っています: 〜と思います states the speaker's immediate thought right now. 〜と思っています expresses a continuous thought held over time or a third party's opinion (田中さんは〜と思っています).\n• Negative Opinions: Put the negative INSIDE the quoted clause (来ないと思います = I don't think they will come), rather than negating 思います.",
      "table": {
        "headers": ["Word Type", "Connection", "Example", "Meaning"],
        "rows": [
          ["Verb", "V-plain + と思います", "明日は 雨が 降る と 思います", "I think it will rain tomorrow"],
          ["I-adjective", "I-adj + と思います", "この 本は おもしろい と 思います", "I think this book is interesting"],
          ["Na-adjective", "Na-adj + だ + と思います", "あの 人は 親切だ と 思います", "I think that person is kind"],
          ["Noun", "Noun + だ + と思います", "明日は 日曜日だ と 思います", "I think tomorrow is Sunday"]
        ]
      },
      "examples": [
        {
          "jp": "これは おもしろいと 思います。",
          "romaji": "Kore wa omoshiroi to omoimasu.",
          "en": "I think that this is interesting."
        },
        {
          "jp": "明日は 寒いと 思います。",
          "romaji": "Ashita wa samui to omoimasu.",
          "en": "I think that tomorrow will be cold."
        },
        {
          "jp": "彼女は 親切な 人だと 思います。",
          "romaji": "Kanojo wa shinsetsu na hito da to omoimasu.",
          "en": "I think that she is a kind person."
        },
        {
          "jp": "会議は 5時からだと 思います。",
          "romaji": "Kaigi wa go-ji kara da to omoimasu.",
          "en": "I think the meeting starts from 5:00."
        }
      ]
    }
  ],
  "quiz": [
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct plain form connection: \"I think this is interesting.\"",
      "question": "これは＿＿＿と思います。",
      "options": [
        "おもしろかっただ",
        "おもしろくないだ",
        "おもしろい",
        "おもしろいだ"
      ],
      "correctAnswer": 2,
      "explanation": "い-adjectives take と思います in plain form directly without だ: おもしろいと思います.",
      "romaji": "Kore wa ___ to omoimasu.",
      "romajiOptions": [
        "omoshirokatta da",
        "omoshirokunai da",
        "omoshiroi",
        "omoshiroi da"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct form: \"I think tomorrow will be cold.\"",
      "question": "明日は＿＿＿と思います。",
      "options": [
        "あついだ",
        "あつくないだ",
        "さむいだ",
        "さむい"
      ],
      "correctAnswer": 3,
      "explanation": "Plain form of 寒い is 寒い without だ: 寒いと思います.",
      "romaji": "Ashita wa ___ to omoimasu.",
      "romajiOptions": [
        "atsui da",
        "atsukunai da",
        "samui da",
        "samui"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct Na-adjective connection before と思います (\"I think that town is quiet\"):",
      "question": "あの 町は ＿＿＿ と 思います。",
      "options": [
        "静かだ",
        "静かな",
        "静か",
        "静かです"
      ],
      "correctAnswer": 0,
      "explanation": "Na-adjectives and Nouns MUST keep だ before と思います in the present affirmative: 静かだと思います.",
      "romaji": "Ano machi wa ___ to omoimasu.",
      "romajiOptions": [
        "shizuka da",
        "shizuka na",
        "shizuka",
        "shizuka desu"
      ]
    },
    {
      "type": "fill-blank",
      "prompt": "Complete the Noun opinion sentence (\"I think tomorrow is Sunday\"):",
      "sentence": "明日は ＿＿＿ と 思います。",
      "blankWord": "日曜日だ",
      "options": [
        "日曜日だ",
        "日曜日な",
        "日曜日",
        "日曜日です"
      ],
      "correctAnswer": 0,
      "explanation": "Nouns require plain copula だ before と思います: 日曜日だと思います.",
      "romaji": "Ashita wa ___ to omoimasu."
    },
    {
      "type": "word-bank",
      "prompt": "Build the sentence: \"I don't think Tanaka-san will come.\"",
      "chips": [
        "田中さんは",
        "来ないと",
        "思います"
      ],
      "correctOrder": [
        "田中さんは",
        "来ないと",
        "思います"
      ],
      "explanation": "In Japanese, negate the inner verb (来ない) before と思います ('I think he won't come')."
    }
  ]
};

export const lessonMeta = {
  "id": "n4-to-omoimasu-opinions",
  "jlptLevel": "N4",
  "grammarPoints": [
    "～と思います (~to omoimasu)"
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
