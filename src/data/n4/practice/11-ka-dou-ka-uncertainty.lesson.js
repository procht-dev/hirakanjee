// JLPT N4 Lesson Module
export const lesson = {
  "id": "n4-ka-dou-ka-uncertainty",
  "number": 11,
  "title": "JLPT N4: ～かどうかわかりません (Indirect Questions: \"Whether or Not\")",
  "shortTitle": "～かどうかわかりません",
  "category": "Indirect Questions",
  "subtitle": "Understand how to express uncertainty or indirect statements with ka dou ka wakarimasen (“I don’t know whether…”).",
  "formula": "Plain form + かどうか わかりません / 知りません / 聞きます",
  "description": "〜かどうか embeds a yes/no question into a main sentence to express \"whether or not...\". It connects directly to the plain form of verbs, i-adjectives, na-adjectives (no だ), and nouns (no だ). When a question word like だれ or どこ is present, use plain form + か instead of かどうか.",
  "sections": [
    {
      "title": "1. Usage and Formation of ～かどうか",
      "content": "• Verb: 来るかどうかわかりません (I don't know whether he will come or not)\n• Potential: 行けるかどうか (whether I can go or not)\n• I-adj: 天気がいいかどうか (whether the weather is good or not)\n• Na-adj / Noun: 暇かどうか / 本当かどうか (whether one is free / true — NO だ!)\n\nCommon verbs paired with 〜かどうか:\n- わかりません (I don't know)\n- 調べます (I will investigate / check)\n- 聞いてみます (I will ask)",
      "table": {
        "headers": ["Word Type", "Connection", "Example", "Meaning"],
        "rows": [
          ["Verb (Plain)", "V-plain + かどうか", "彼が 来る かどうか", "whether he is coming or not"],
          ["I-adjective", "I-adj + かどうか", "これで いい かどうか", "whether this is good or not"],
          ["Na-adjective", "Na-adj (no だ) + かどうか", "明日 暇 かどうか", "whether (they are) free tomorrow"],
          ["Noun", "Noun (no だ) + かどうか", "この 話が 本当 かどうか", "whether this story is true or not"]
        ]
      },
      "examples": [
        {
          "jp": "これで いいか どうか チェックして ください。",
          "romaji": "Kore de ii ka dou ka chekku shite kudasai.",
          "en": "Please check whether this is all right or not."
        },
        {
          "jp": "明日は 行けるか どうか わかりません。",
          "romaji": "Ashita wa ikeru ka dou ka wakarimasen.",
          "en": "I don't know whether I will be able to go tomorrow."
        },
        {
          "jp": "来週、 出張が あるか どうか わかりません。",
          "romaji": "Raishuu, shucchou ga aru ka dou ka wakarimasen.",
          "en": "I don't know whether I have a business trip next week."
        },
        {
          "jp": "彼が 来るか どうか 知っていますか。",
          "romaji": "Kare ga kuru ka dou ka shitte imasu ka.",
          "en": "Do you know whether he is coming or not?"
        }
      ]
    },
    {
      "title": "2. Yes/No (～かどうか) vs. Question-Word Clauses (～か)",
      "content": "• Use ～かどうか ONLY for Yes/No uncertainty ('whether or not').\n• When an embedded question contains a question word (いつ, だれ, どこ, 何, いくら, どう), NEVER use どうか — use [Question Word + Plain form + か] instead!\n  - ✕ いつ彼が来るかどうかわかりません\n  - ○ いつ彼が来るかわかりません (I don't know when he is coming).",
      "table": {
        "headers": ["Question Type", "Pattern", "Example", "Meaning"],
        "rows": [
          ["Yes / No", "Plain (no だ) + かどうか", "駅が 近い かどうか 調べます", "I will check whether the station is close"],
          ["Question Word", "Q-word + Plain (no だ) + か", "何時に 始まるか 教えて ください", "Please tell me what time it starts"]
        ]
      },
      "examples": [
        {
          "jp": "会議が 何時に 始まるか わかりません。",
          "romaji": "Kaigi ga nan-ji ni hajimaru ka wakarimasen.",
          "en": "I don't know what time the meeting starts."
        }
      ]
    }
  ],
  "quiz": [
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct structure: \"Please check whether this is good or not.\"",
      "question": "これで＿＿＿チェックしてください。",
      "options": [
        "いいだかどうか",
        "いいですかどうか",
        "いいかどうか",
        "いいどうか"
      ],
      "correctAnswer": 2,
      "explanation": "Attach かどうか directly to plain form: いいかどうか.",
      "romaji": "Kore de ___ chekku shite kudasai.",
      "romajiOptions": [
        "ii da ka dou ka",
        "ii desu ka dou ka",
        "ii ka dou ka",
        "ii dou ka"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct potential embedding: \"I don't know whether I can go tomorrow.\"",
      "question": "明日は＿＿＿わかりません。",
      "options": [
        "行けるかどうか",
        "行けるどうか",
        "行けますかどうか",
        "行けますどうか"
      ],
      "correctAnswer": 0,
      "explanation": "Use plain potential form 行ける + かどうか: 行けるかどうか.",
      "romaji": "Ashita wa ___ wakarimasen.",
      "romajiOptions": [
        "ikeru ka dou ka",
        "ikeru dou ka",
        "ikemasu ka dou ka",
        "ikemasu dou ka"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct indirect question WITH a question word (\"I don't know when he is coming\"):",
      "question": "彼が いつ ＿＿＿ わかりません。",
      "options": [
        "来るか",
        "来るかどうか",
        "来るだか",
        "来ますか"
      ],
      "correctAnswer": 0,
      "explanation": "When a question word (いつ, だれ, どこ, 何) is present, NEVER use かどうか; use [Plain form + か] (来るか).",
      "romaji": "Kare ga itsu ___ wakarimasen.",
      "romajiOptions": [
        "kuru ka",
        "kuru ka dou ka",
        "kuru da ka",
        "kimasu ka"
      ]
    },
    {
      "type": "fill-blank",
      "prompt": "Embed a Noun clause (\"whether this story is true or not\"):",
      "sentence": "この 話が ＿＿＿ わかりません。",
      "blankWord": "本当かどうか",
      "options": [
        "本当かどうか",
        "本当だかどうか",
        "本当なのかどうか",
        "本当どうか"
      ],
      "correctAnswer": 0,
      "explanation": "Nouns and Na-adjectives drop だ before かどうか (本当かどうか, NOT 本当だかどうか).",
      "romaji": "Kono hanashi ga ___ wakarimasen."
    },
    {
      "type": "word-bank",
      "prompt": "Build the sentence: \"Do you know whether he is coming or not?\"",
      "chips": [
        "彼が",
        "来る",
        "かどうか",
        "知っていますか"
      ],
      "correctOrder": [
        "彼が",
        "来る",
        "かどうか",
        "知っていますか"
      ],
      "explanation": "[Plain clause + かどうか] + 知っていますか."
    }
  ]
};

export const lessonMeta = {
  "id": "n4-ka-dou-ka-uncertainty",
  "jlptLevel": "N4",
  "grammarPoints": [
    "～かどうかわかりません"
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
