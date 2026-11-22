// JLPT N4 Lesson Module
export const lesson = {
  "id": "n4-kanji-quiz-100",
  "number": 1,
  "title": "JLPT N4: Kanji Quiz 100 (Essential Reading & Recognition)",
  "shortTitle": "JLPT N4 Kanji Quiz 100",
  "category": "Kanji Quiz",
  "subtitle": "Test your knowledge with 100 essential JLPT N4 kanji.",
  "formula": "10 Quiz Sets × 10 Questions = 100 Contextual Kanji Drills",
  "description": "Master 100 core JLPT N4 kanji through contextual sentence reading drills. Learn to distinguish lookalike kanji characters and master common onyomi and kunyomi compound readings (jukugo).",
  "sections": [
    {
      "title": "1. The 100 Kanji Challenge Framework",
      "content": "The N4 Kanji Challenge divides essential N4 kanji into 10 structured sets of 10 questions each.\n\nKey focus points:\n• Contextual Reading: Selecting the correct kanji for hiragana readings embedded in full sentences.\n• Lookalike Distinctions: Distinguishing deceptively similar radicals and components (e.g. 立てる vs. 建てる; 医 vs. 臣; 使う vs. 便).\n• Transitive / Intransitive Kanji: Recognizing verbs like 集める (gather vt) vs. 集まる (gather vi), 閉める vs. 閉まる.",
      "table": null,
      "examples": [
        {
          "jp": "家を 建てる ために 銀行から お金を 借りました。",
          "romaji": "Ie o tateru tame ni ginkou kara okane o karimashita.",
          "en": "I borrowed money from the bank in order to build a house."
        },
        {
          "jp": "あの人の お父さんは お医者さん らしいですよ。",
          "romaji": "Ano hito no otousan wa oishasan rashii desu yo.",
          "en": "It seems that person’s father is a doctor."
        },
        {
          "jp": "店の 前に たくさんの 人が 集まって います。",
          "romaji": "Mise no mae ni takusan no hito ga atsumatte imasu.",
          "en": "A lot of people are gathering in front of the store."
        },
        {
          "jp": "私の 部屋に 来るように 伝えて ください。",
          "romaji": "Watashi no heya ni kuru you ni tsutaete kudasai.",
          "en": "Please tell them to come to my room."
        }
      ]
    },
    {
      "title": "2. High-Yield N4 Kanji Compounds Reference Table",
      "content": "",
      "table": {
        "headers": [
          "Kanji Compound",
          "Hiragana",
          "English Meaning",
          "Key Distinctions"
        ],
        "rows": [
          [
            "建てる",
            "たてる",
            "build / construct",
            "Used for physical buildings (vs. 立てる: stand up)"
          ],
          [
            "お医者さん",
            "おいしゃさん",
            "medical doctor",
            "医 (medicine) + 者 (expert/person)"
          ],
          [
            "部屋",
            "へや",
            "room",
            "部 (part/division) + 屋 (room/shop)"
          ],
          [
            "集まる",
            "あつまる",
            "gather / assemble",
            "Intransitive verb (人が集まる); vs. 集める"
          ],
          [
            "運ぶ",
            "はこぶ",
            "carry / transport",
            "運 (transport/fortune); 運転する (to drive)"
          ],
          [
            "考える",
            "かんがえる",
            "think / consider",
            "考 (think); 考古学 (archaeology)"
          ],
          [
            "貸す",
            "かす",
            "lend",
            "貸 (lend); vs. 借りる (borrow)"
          ],
          [
            "借りる",
            "かりる",
            "borrow",
            "借 (borrow); 借金 (debt/loan)"
          ],
          [
            "通る",
            "とおる",
            "pass through / commute",
            "通 (pass); 通う (commute to work/school)"
          ],
          [
            "始まる",
            "はじまる",
            "begin / start",
            "Intransitive (映画が始まる); vs. 始める"
          ]
        ]
      },
      "examples": []
    },
    {
      "title": "3. Effective Daily Study Routine",
      "content": "• Study 1 set (10 kanji) per day.\n• Always read the complete sentence aloud to build natural syntactic cadence.\n• Write down missed characters on the Hirakanjee handwriting canvas to reinforce stroke count and balance.",
      "table": null,
      "examples": []
    }
  ],
  "quiz": [
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct kanji for: 家を【たてる】ために銀行からお金を借りました。",
      "question": "家を＿＿＿ために 銀行から お金を 借りました。",
      "options": [
        "建てる",
        "立てる",
        "主てる",
        "健てる"
      ],
      "correctAnswer": 0,
      "explanation": "建てる (たてる) specifically means to construct or build a building/house.",
      "romaji": "Ie o ___ tame ni ginkou kara okane o karimashita.",
      "romajiOptions": [
        "tateru",
        "tateru",
        "tateru",
        "tateru"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct kanji for: あの人のお父さんは【おいしゃさん】らしいですよ。",
      "question": "あの人の お父さんは ＿＿＿ らしいですよ。",
      "options": [
        "お医者さん",
        "お臣者さん",
        "お医考さん",
        "お臣考さん"
      ],
      "correctAnswer": 0,
      "explanation": "医者 (いしゃ) is written with 医 (medicine) and 者 (person).",
      "romaji": "Ano hito no otousan wa ___ rashii desu yo.",
      "romajiOptions": [
        "oishasan",
        "oshinshasan",
        "oikousan",
        "oshinkousan"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct kanji for: 店の前にたくさんの人が【あつまって】います。",
      "question": "店の 前に たくさんの 人が ＿＿＿ います。",
      "options": [
        "集まって",
        "焦まって",
        "進まって",
        "準まって"
      ],
      "correctAnswer": 0,
      "explanation": "集まる (あつまる) means \"to gather or congregate\".",
      "romaji": "Mise no mae ni takusan no hito ga ___ imasu.",
      "romajiOptions": [
        "atsumatte",
        "kogematte",
        "susumatte",
        "junmatte"
      ]
    },
    {
      "type": "word-bank",
      "prompt": "Build the sentence: \"Please tell them to come to my room.\"",
      "chips": [
        "わたしの",
        "へやに",
        "くるように",
        "つたえて",
        "ください。"
      ],
      "correctOrder": [
        "わたしの",
        "へやに",
        "くるように",
        "つたえて",
        "ください。"
      ],
      "explanation": "私の (my) 部屋に (to room) 来るように (to come) 伝えてください (please convey)."
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct reading for「運ぶ」(to carry/transport):",
      "question": "重い 荷物を ＿＿＿ました。",
      "options": [
        "はこび",
        "あつみ",
        "かんがえ",
        "とおし"
      ],
      "correctAnswer": 0,
      "explanation": "運ぶ is read はこぶ (hakobu: to carry/transport).",
      "romaji": "Omoi nimotsu o ___mashita.",
      "romajiOptions": [
        "hakobi",
        "atsumi",
        "kangae",
        "tooshi"
      ]
    },
    {
      "type": "fill-blank",
      "prompt": "Choose the kanji meaning 'borrowed' (貸す vs 借りる):",
      "sentence": "友だちに 傘を ＿＿＿ました。",
      "blankWord": "借り",
      "options": [
        "借り",
        "貸し",
        "運び",
        "通り"
      ],
      "correctAnswer": 0,
      "explanation": "借りる (かりる) means to borrow (from someone); 貸す (かす) means to lend (to someone).",
      "romaji": "Tomodachi ni kasa o ___mashita."
    }
  ]
};

export const lessonMeta = {
  "id": "n4-kanji-quiz-100",
  "jlptLevel": "N4",
  "grammarPoints": [
    "JLPT N4 Kanji Quiz 100"
  ],
  "generationConfig": {
    "sentenceTemplates": [],
    "vocabularyScope": [
      "n4-kanji"
    ],
    "difficulty": "intermediate"
  }
};

export default lesson;
