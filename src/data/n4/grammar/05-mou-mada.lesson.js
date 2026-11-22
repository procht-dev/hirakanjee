// JLPT N4 Lesson Module
export const lesson = {
  "id": "mou-mada",
  "number": 5,
  "title": "JLPT N4: もう・まだ (\"Already\" and \"Not yet\")",
  "shortTitle": "もう・まだ (Mou / Mada)",
  "category": "Time & State Adverbs",
  "subtitle": "Practice using もう and まだ to express “already” and “not yet” in daily Japanese.",
  "formula": "もう + Past / まだ + ていません",
  "description": "Master time aspect pairs: もう (already) + affirmative verb expresses completion; まだ (not yet) + V-ていません expresses an action that has not occurred yet.",
  "sections": [
    {
      "title": "1. Completed vs. Incomplete Actions",
      "content": "• もう たべましたか。はい、もう たべました。(Did you already eat? Yes, I already ate.)\n• いいえ、まだ たべていません。(No, I haven’t eaten yet.) Note: Do NOT say まだ たべませんでした.",
      "examples": [
        {
          "jp": "もう ひるごはんを たべましたか。",
          "romaji": "Mou hirugohan o tabemashita ka.",
          "en": "Have you already eaten lunch?"
        },
        {
          "jp": "いいえ、まだ たべていません。",
          "romaji": "Iie, mada tabete imasen.",
          "en": "No, I have not eaten yet."
        }
      ]
    },
    {
      "title": "2. もう〜ない / まだ〜ている & ～ばかり vs ～ところ",
      "content": "• もう + Negative = 'no longer / not anymore' (もう食べられません: I cannot eat anymore).\n• まだ + Affirmative = 'still' (まだ雨が降っています: It is still raining).\n• ～たばかり vs ～ところ (Both mean 'just did'):\n  - V-た + ばかり: Subjective feeling that an event happened recently (even weeks/months ago: 先月日本に来たばかりです).\n  - V-辞書形 + ところ: About to do right now (今から出かけるところです).\n  - V-ている + ところ: In the middle of doing right now (今食べているところです).\n  - V-た + ところ: Literally just finished moments ago (今駅に着いたところです).",
      "table": {
        "headers": ["Pattern", "Aspect / Timing", "Example", "Meaning"],
        "rows": [
          ["もう + V-ました", "Already completed", "もう 宿題を しました", "I already did my homework"],
          ["もう + V-ません", "No longer / Not anymore", "もう おなかが いっぱいで 食べられません", "I am full and can't eat anymore"],
          ["まだ + V-ています", "Still ongoing", "まだ 雨が 降っています", "It is still raining"],
          ["まだ + V-ていません", "Not yet done", "まだ 決めていません", "I haven't decided yet"],
          ["V-た + ばかりです", "Subjectively recent", "先月 卒業したばかりです", "I just graduated last month"],
          ["V-た + ところです", "Literally just finished", "たった今 着いたところです", "I arrived just this second"]
        ]
      },
      "examples": [
        {
          "jp": "もう おなかが いっぱいなので、 食べられません。",
          "romaji": "Mou onaka ga ippai na node, taberaremasen.",
          "en": "I am full now, so I cannot eat anymore."
        },
        {
          "jp": "日本へ 来たばかりなので、 まだ 漢字が 読めません。",
          "romaji": "Nihon e kita bakari na node, mada kanji ga yomemasen.",
          "en": "Because I just came to Japan, I still cannot read kanji."
        },
        {
          "jp": "今 昼ごはんを 食べているところです。",
          "romaji": "Ima hirugohan o tabete iru tokoro desu.",
          "en": "I am right in the middle of eating lunch."
        }
      ]
    }
  ],
  "quiz": [
    {
      "type": "multiple-choice",
      "prompt": "How do you say \"I have not done my homework yet\"?",
      "question": "しゅくだいを ＿＿＿。",
      "options": [
        "まだ しませんでした",
        "まだ していません",
        "もう しませんでした",
        "もう していません"
      ],
      "correctAnswer": 1,
      "explanation": "\"Not yet done\" is always まだ + ていません in Japanese.",
      "romaji": "Shukudai o ___.",
      "romajiOptions": [
        "mada shimasen deshita",
        "mada shite imasen",
        "mou shimasen deshita",
        "mou shite imasen"
      ]
    },
    {
      "type": "fill-blank",
      "prompt": "Fill in the blank with \"already\":",
      "sentence": "宿題は___終わりましたか。",
      "blankWord": "もう",
      "options": [
        "もう",
        "まだ",
        "もっと",
        "ずっと"
      ],
      "correctAnswer": 0,
      "explanation": "もう終わりましたか means 'Has it finished already?'",
      "romaji": "Shukudai wa ___ owarimashita ka."
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the adverb for \"not yet\":",
      "question": "彼女は___来ていませんよ。",
      "options": [
        "もう",
        "まだ",
        "もっと",
        "ちょうど"
      ],
      "correctAnswer": 1,
      "explanation": "まだ + ていません expresses that an expected action hasn't taken place yet: 'She hasn't come yet.'",
      "romaji": "Kanojo wa ___ kite imasen yo.",
      "romajiOptions": [
        "mou",
        "mada",
        "motto",
        "choudo"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Which uses もう to mean a completed state?",
      "question": "Which sentence uses もう to express a completed state?",
      "options": [
        "もう食べました",
        "まだ食べません",
        "もっと食べます",
        "まだ食べた"
      ],
      "correctAnswer": 0,
      "explanation": "もう食べました indicates an action that has already finished ('I already ate').",
      "romajiOptions": [
        "Mou tabemashita",
        "Mada tabemasen",
        "Motto tabemasu",
        "Mada tabeta"
      ]
    },
    {
      "type": "fill-blank",
      "prompt": "Fill in the blank (still hasn't come):",
      "sentence": "田中さんは___来ていません。",
      "blankWord": "まだ",
      "options": [
        "まだ",
        "もう",
        "いつも",
        "あまり"
      ],
      "correctAnswer": 0,
      "explanation": "田中さんはまだ来ていません: Tanaka-san has not arrived yet.",
      "romaji": "Tanaka-san wa ___ kite imasen."
    },
    {
      "type": "multiple-choice",
      "prompt": "How do you say \"I am full and cannot eat anymore\" using もう?",
      "question": "おなかが いっぱいなので、＿＿＿ 食べられません。",
      "options": [
        "もう",
        "まだ",
        "ずっと",
        "ちょうど"
      ],
      "correctAnswer": 0,
      "explanation": "もう + Negative verb means 'no longer / not anymore' (もう食べられません).",
      "romaji": "Onaka ga ippai na node, ___ taberaremasen.",
      "romajiOptions": [
        "mou",
        "mada",
        "zutto",
        "choudo"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the right expression for \"I am just about to leave the house right now\":",
      "question": "いまから いえを でる ＿＿＿ です。",
      "options": [
        "ところ",
        "ばかり",
        "もう",
        "まだ"
      ],
      "correctAnswer": 0,
      "explanation": "V-dict + ところです expresses an action about to happen right now. ～ばかり only attaches to V-た (and expresses a subjective recent event).",
      "romaji": "Ima kara ie o deru ___ desu.",
      "romajiOptions": [
        "tokoro",
        "bakari",
        "mou",
        "mada"
      ]
    }
  ]
};

export const lessonMeta = {
  "id": "mou-mada",
  "jlptLevel": "N4",
  "grammarPoints": [
    "もう・まだ (Mou / Mada)"
  ],
  "generationConfig": {
    "sentenceTemplates": [],
    "vocabularyScope": [
      "n4-core"
    ],
    "difficulty": "intermediate"
  }
};

export default lesson;
