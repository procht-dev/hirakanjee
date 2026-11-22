// JLPT N4 Lesson Module
export const lesson = {
  "id": "n4-noni-contrast",
  "number": 6,
  "title": "JLPT N4: ～のに (Unexpected Contrast / Even Though)",
  "shortTitle": "～のに (~noni)",
  "category": "Contrasts & Paradoxes",
  "subtitle": "Master the usage of noni to express unexpected contrasts, an essential pattern for JLPT N4 learners.",
  "formula": "Plain form + のに (Na-adj / Noun: な + のに)",
  "description": "〜のに expresses unexpected contrast (\"in spite of\", \"even though\", \"despite\"). The result in the second clause goes against what naturally would be expected based on the first clause. Unlike the neutral connector 〜が/〜けれど, 〜のに often conveys the speaker's surprise, disbelief, frustration, or disappointment.",
  "sections": [
    {
      "title": "1. Formation & Nuance of ～のに vs. ～ても",
      "content": "• Verb: 勉強したのに / 勉強しなかったのに\n• I-adj: 忙しいのに / 寒かったのに\n• Na-adj / Noun: 休み「な」のに / 日曜日「な」のに (Requires な before のに!)\n\nNuance & Restrictions:\n• ～のに vs. ～ても: ～のに describes a real, factual surprise/disappointment ('Even though X actually happened...'). ～ても covers hypotheticals ('Even if X happens...') and allows requests/commands.\n• Restriction: Never follow ～のに with commands, requests, or invitations (✕ 日曜日なのに、出かけましょう → ○ 日曜日ですが、出かけましょう).",
      "table": {
        "headers": ["Word Type", "Connection", "Example", "Meaning"],
        "rows": [
          ["Verb", "Plain + のに", "薬を 飲んだのに、 治りません", "Even though I took medicine, I haven't recovered"],
          ["I-adjective", "I-adj + のに", "高いのに、 おいしくないです", "Even though it's expensive, it's not tasty"],
          ["Na-adjective", "Na-adj + な + のに", "暇なのに、 手伝って くれません", "Even though they're free, they won't help"],
          ["Noun", "Noun + な + のに", "日曜日なのに、 仕事が あります", "Even though it's Sunday, I have work"]
        ]
      },
      "examples": [
        {
          "jp": "勉強しなかったのに、 テストは 100点でした。",
          "romaji": "Benkyou shinakatta noni, tesuto wa hyaku-ten deshita.",
          "en": "Even though I didn't study, I got 100 points on the test!"
        },
        {
          "jp": "一生懸命 勉強したのに、 テストは 50点でした。",
          "romaji": "Isshoukenmei benkyou shita noni, tesuto wa gojuu-ten deshita.",
          "en": "Even though I studied with all my might, my score was only 50 points."
        },
        {
          "jp": "明日は 日曜日なのに、 会社に 行かなければなりません。",
          "romaji": "Ashita wa nichiyoubi na noni, kaisha ni ikanakereba narimasen.",
          "en": "Even though tomorrow is Sunday, I have to go to work."
        },
        {
          "jp": "春なのに、 今日は とても 寒いです。",
          "romaji": "Haru na noni, kyou wa totemo samui desu.",
          "en": "Even though it is spring, today is very cold."
        }
      ]
    }
  ],
  "quiz": [
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct connection: \"Even though tomorrow is Sunday, I must go to the office.\"",
      "question": "明日は＿＿＿のに会社に行かなければなりません。",
      "options": [
        "日曜日",
        "日曜日だ",
        "日曜日だな",
        "日曜日な"
      ],
      "correctAnswer": 3,
      "explanation": "Nouns and な-adjectives take な before のに: 日曜日なのに.",
      "romaji": "Ashita wa ___ noni kaisha ni ikanakereba narimasen.",
      "romajiOptions": [
        "nichiyoubi",
        "nichiyoubi da",
        "nichiyoubi da na",
        "nichiyoubi na"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct form: \"Even though it was nice weather in the morning, it's raining this afternoon.\"",
      "question": "午前中はいい＿＿＿のに午後は雨が降っています。",
      "options": [
        "天気",
        "天気だ",
        "天気だった",
        "天気な"
      ],
      "correctAnswer": 2,
      "explanation": "Past state for nouns before のに is だった: 午前中はいい天気だったのに.",
      "romaji": "Gozenchuu wa ii ___ noni gogo wa ame ga futte imasu.",
      "romajiOptions": [
        "tenki",
        "tenki da",
        "tenki datta",
        "tenki na"
      ]
    },
    {
      "type": "fill-blank",
      "prompt": "Complete the sentence expressing disappointment (\"Even though I took medicine...\"):",
      "sentence": "薬を 飲んだ＿＿＿、 まだ 治りません。",
      "blankWord": "のに",
      "options": [
        "のに",
        "ので",
        "から",
        "なら"
      ],
      "correctAnswer": 0,
      "explanation": "～のに expresses an unexpected or disappointing contrast ('Even though I took medicine, I haven't recovered yet').",
      "romaji": "Kusuri o nonda ___, mada naorimasen."
    },
    {
      "type": "word-bank",
      "prompt": "Build the sentence: \"Even though it is spring, today is cold.\"",
      "chips": [
        "春",
        "なのに、",
        "今日は",
        "寒いです"
      ],
      "correctOrder": [
        "春",
        "なのに、",
        "今日は",
        "寒いです"
      ],
      "explanation": "Noun (春) + な + のに expresses unexpected contrast ('Even though it is spring...')."
    },
    {
      "type": "error-hunt",
      "prompt": "Which sentence misuses ～のに by following it with an invitation/volition?",
      "options": [
        "寒いのに、窓が開いています",
        "日曜日なのに、公園へ行きましょう",
        "高いのに、あまりおいしくないです",
        "約束したのに、来ませんでした"
      ],
      "correctAnswer": 1,
      "explanation": "「日曜日なのに、公園へ行きましょう」 is unnatural because ～のに cannot precede invitations, requests, or commands. Use ～が or ～けれど instead.",
      "romajiOptions": [
        "Samui noni, mado ga aite imasu",
        "Nichiyoubi na noni, kouen e ikimashou",
        "Takai noni, amari oishikunai desu",
        "Yakusoku shita noni, kimasen deshita"
      ]
    }
  ]
};

export const lessonMeta = {
  "id": "n4-noni-contrast",
  "jlptLevel": "N4",
  "grammarPoints": [
    "～のに (~noni)"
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
