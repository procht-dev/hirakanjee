// JLPT N4 Lesson Module
export const lesson = {
  "id": "n4-koto-ga-dekimasu",
  "number": 3,
  "title": "JLPT N4: ～ことができます (Ability & Possibility)",
  "shortTitle": "～ことができます",
  "category": "Potential & Ability",
  "subtitle": "Master the phrase ～ことができます (can do …) for JLPT N4: practice forms and usage in context.",
  "formula": "Verb [Dictionary Form] + ことができます / できません",
  "description": "Attaching ことができます to a dictionary-form verb nominalizes the action and expresses either personal ability (I know how to...) or external possibility (it is permitted/possible to...). It is grammatically equivalent to the potential form (可能形), but carries a more structured, explicit tone.",
  "sections": [
    {
      "title": "1. Expressing What You Can and Cannot Do",
      "content": "• Verb [辞書形] + ことができます = Can do / Able to do\n• Verb [辞書形] + ことができません = Cannot do / Unable to do\n• Verb [辞書形] + ことができました = Was able to do (past capability / achievement)",
      "table": {
        "headers": ["Pattern", "Tense / Polarity", "Example", "Meaning"],
        "rows": [
          ["V-dict + ことができます", "Present Affirmative", "漢字を 読む ことが できます", "can read kanji"],
          ["V-dict + ことができません", "Present Negative", "泳ぐ ことが できません", "cannot swim"],
          ["V-dict + ことができました", "Past Affirmative", "予約する ことが できました", "was able to reserve"],
          ["V-dict + ことができませんでした", "Past Negative", "行く ことが できませんでした", "could not go"]
        ]
      },
      "examples": [
        {
          "jp": "日本語を 話す ことが できます。",
          "romaji": "Nihongo o hanasu koto ga dekimasu.",
          "en": "I can speak Japanese."
        },
        {
          "jp": "漢字を 読む ことが できません。",
          "romaji": "Kanji o yomu koto ga dekimasen.",
          "en": "I cannot read kanji."
        },
        {
          "jp": "明日は 仕事が あるので、 行く ことが できません。",
          "romaji": "Ashita wa shigoto ga aru node, iku koto ga dekimasen.",
          "en": "Because I have work tomorrow, I cannot go."
        },
        {
          "jp": "ネットで チケットを 予約する ことが できました。",
          "romaji": "Netto de chiketto o yoyaku suru koto ga dekimashita.",
          "en": "I was able to reserve the ticket online."
        }
      ]
    },
    {
      "title": "2. Comparison with Potential Form (可能形) & Particle を vs が",
      "content": "• 日本語を 話すことができます ＝ 日本語が 話せます (Both mean \"can speak Japanese\"). Notice that ～ことができます keeps を on the inner verb's object (日本語を話す), whereas the potential form shifts を to が (日本語が話せます).\n• 食べることができます ＝ 食べられます (Both mean \"can eat\").\nIn everyday spoken conversations, the potential form is more concise, while 〜ことができます is especially common in formal announcements, rules, and with compound verbs.",
      "examples": [
        {
          "jp": "ここでは クレジットカードを 使う ことが できます。",
          "romaji": "Koko de wa kurejitto kaado o tsukau koto ga dekimasu.",
          "en": "You can use credit cards here."
        }
      ]
    }
  ],
  "quiz": [
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct form: \"I can drive a car.\"",
      "question": "わたしは 車を＿＿＿ことができます。",
      "options": [
        "運転する",
        "運転して",
        "運転した",
        "運転します"
      ],
      "correctAnswer": 0,
      "explanation": "Before ことができます, always use the dictionary form: 運転する.",
      "romaji": "Watashi wa kuruma o ___ koto ga dekimasu.",
      "romajiOptions": [
        "unten suru",
        "unten shite",
        "unten shita",
        "unten shimasu"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the appropriate response: \"Can you come to tomorrow's party?\"",
      "question": "「あしたのパーティーに来られますか。」「すみません、あしたは＿＿＿。」",
      "options": [
        "行くことができません",
        "行かないことができます",
        "行くことがあり",
        "行きました"
      ],
      "correctAnswer": 0,
      "explanation": "Expressing inability to attend: 行くことができません (I cannot go).",
      "romaji": "\"Ashita no paatii ni koraremasu ka.\" \"Sumimasen, ashita wa ___.\"",
      "romajiOptions": [
        "iku koto ga dekimasen",
        "ikanai koto ga dekimasu",
        "iku koto ga ari",
        "ikimashita"
      ]
    },
    {
      "type": "word-bank",
      "prompt": "Build the sentence: \"I can speak Japanese well.\"",
      "chips": [
        "日本語を",
        "上手に",
        "話すことが",
        "できます"
      ],
      "correctOrder": [
        "日本語を",
        "上手に",
        "話すことが",
        "できます"
      ],
      "explanation": "日本語を (Japanese) + 上手に (skillfully) + 話すことが (to speak) + できます (can)."
    },
    {
      "type": "fill-blank",
      "prompt": "Complete the past achievement sentence (\"I was able to reserve the ticket online\"): ",
      "sentence": "ネットで チケットを 予約する ことが ＿＿＿。",
      "blankWord": "できました",
      "options": [
        "できました",
        "できます",
        "あります",
        "なりました"
      ],
      "correctAnswer": 0,
      "explanation": "Past capability or successful completion uses ことができました (できました).",
      "romaji": "Netto de chiketto o yoyaku suru koto ga ___."
    },
    {
      "type": "error-hunt",
      "prompt": "Which sentence has an UNGRAMMATICAL verb form before ことができます?",
      "options": [
        "ピアノを弾くことができます",
        "日本語を話しますことができます",
        "自転車に乗ることができます",
        "漢字を読むことができません"
      ],
      "correctAnswer": 1,
      "explanation": "「日本語を話しますことができます」 is invalid because ことができます requires the plain dictionary form (話す), NEVER the polite ます-form (話します).",
      "romajiOptions": [
        "Piano o hiku koto ga dekimasu",
        "Nihongo o hanashimasu koto ga dekimasu",
        "Jitensha ni noru koto ga dekimasu",
        "Kanji o yomu koto ga dekimasen"
      ]
    }
  ]
};

export const lessonMeta = {
  "id": "n4-koto-ga-dekimasu",
  "jlptLevel": "N4",
  "grammarPoints": [
    "～ことができます"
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
