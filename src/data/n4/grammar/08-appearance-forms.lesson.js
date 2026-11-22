// JLPT N4 Lesson Module
export const lesson = {
  "id": "appearance-forms",
  "number": 8,
  "category": "Grammar",
  "shortTitle": "そう・よう・みたい・らしい",
  "title": "Appearance & Conjecture: そう・よう・みたい・らしい",
  "subtitle": "Master the four ways to say \"looks like / seems like / apparently\" in Japanese.",
  "description": "Learn to distinguish the four appearance/conjecture expressions: ～そう (visual impression), ～よう/みたい (resemblance/inference), and ～らしい (hearsay evidence).",
  "formula": "V-stem/Adj-stem + そう | Plain form + よう/みたい/らしい",
  "sections": [
    {
      "title": "1. Comparison of Appearance, Resemblance & Hearsay Forms",
      "content": "• V-stem / Adj-stem + そうです: Immediate visual impression ('looks like / seems about to'). Irregular: いい → よさそう, ない → なさそう.\n• Plain + そうです: Hearsay ('I heard that...'; e.g., あした 雨が 降るそうです).\n• Plain (Na-adj な / N の) + ようです (Formal) / ～みたいです (Casual): Sensory deduction or resemblance ('just like / seems to be').\n• Plain + らしいです: Indirect hearsay, rumors, or typical character ('apparently / heard from someone').",
      "table": {
        "headers": ["Expression", "Attachment", "Evidence / Nuance", "Example"],
        "rows": [
          ["～そう (Visual)", "V-stem / Adj-stem", "Direct sight / immediate impression", "この ケーキは おいしそうです"],
          ["～そう (Hearsay)", "Plain form", "Information heard from a source", "あした 雨が 降るそうです"],
          ["～よう (Formal)", "Plain / Na+な / N+の", "Sensory inference or resemblance", "だれも いないようです"],
          ["～みたい (Casual)", "Plain / Na / N (no な/の)", "Spoken resemblance or guess", "パンダ みたいです"],
          ["～らしい", "Plain / N / Na (no だ)", "Rumor / indirect hearsay", "うわさでは やめるらしいです"]
        ]
      },
      "examples": [
        {
          "jp": "この りんごは おいしそうです。",
          "romaji": "Kono ringo wa oishisou desu.",
          "en": "This apple looks delicious (visual impression)."
        },
        {
          "jp": "あの くもは パンダ みたいです。",
          "romaji": "Ano kumo wa panda mitai desu.",
          "en": "That cloud looks like a panda (resemblance)."
        },
        {
          "jp": "田中さんは 来月 引っ越すらしいです。",
          "romaji": "Tanaka-san wa raigetsu hikkosu rashii desu.",
          "en": "Apparently, Tanaka-san is moving next month (hearsay)."
        },
        {
          "jp": "へやが 暗いので、だれも いないようです。",
          "romaji": "Heya ga kurai node, dare mo inai you desu.",
          "en": "Since the room is dark, it seems nobody is here (deduction)."
        }
      ]
    }
  ],
  "quiz": [
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct form expressing immediate visual impression: \"That cake looks delicious.\"",
      "question": "あのケーキは おいし＿＿＿。",
      "romaji": "Ano keeki wa oishi___.",
      "options": [
        "そうです",
        "ようです",
        "らしいです",
        "みたいです"
      ],
      "romajiOptions": [
        "sou desu",
        "you desu",
        "rashii desu",
        "mitai desu"
      ],
      "correctAnswer": 0,
      "explanation": "～そう expresses a direct visual impression based on appearance before tasting."
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the hearsay/rumor form: \"Rumor has it that Tanaka-san is quitting the company.\"",
      "question": "うわさによると、たなかさんは かいしゃを やめる＿＿＿。",
      "romaji": "Uwasa ni yoru to, Tanaka-san wa kaisha o yameru ___.",
      "options": [
        "らしいです",
        "つもりです",
        "はずです",
        "ばかりです"
      ],
      "romajiOptions": [
        "rashii desu",
        "tsumori desu",
        "hazu desu",
        "bakari desu"
      ],
      "correctAnswer": 0,
      "explanation": "～らしいです expresses hearsay or rumors heard from indirect sources ('I heard / apparently...')."
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the casual resemblance form: \"That cloud looks just like a panda!\"",
      "question": "あの くもは パンダ＿＿＿ですね。",
      "romaji": "Ano kumo wa panda ___ desu ne.",
      "options": [
        "みたい",
        "そう",
        "よう",
        "らしい"
      ],
      "romajiOptions": [
        "mitai",
        "sou",
        "you",
        "rashii"
      ],
      "correctAnswer": 0,
      "explanation": "Noun + みたい expresses direct visual resemblance ('looks like a panda'). よう requires の (パンダのよう), and visual そう cannot attach directly to nouns."
    },
    {
      "type": "multiple-choice",
      "prompt": "How do you say 'This dictionary looks good (useful)' using ～そう?",
      "question": "この じしょは ＿＿＿ですね。",
      "romaji": "Kono jisho wa ___ desu ne.",
      "options": [
        "よさそう",
        "いそう",
        "いいそう",
        "よくそう"
      ],
      "romajiOptions": [
        "yosasou",
        "isou",
        "iisou",
        "yokusou"
      ],
      "correctAnswer": 0,
      "explanation": "いい is irregular before visual ～そう and becomes よさそう (similarly, ない becomes なさそう)."
    },
    {
      "type": "fill-blank",
      "prompt": "Fill in the blank with visual conjecture (\"looks like it will rain\"): ",
      "sentence": "雨が___そうです。",
      "blankWord": "降り",
      "options": [
        "降り",
        "降る",
        "降った",
        "降れば"
      ],
      "correctAnswer": 0,
      "explanation": "Verb Masu-stem + そうです expresses immediate visual conjecture: 降りそうです ('it looks like it is going to rain').",
      "romaji": "Ame ga ___ sou desu."
    }
  ]
};

export const lessonMeta = {
  "id": "appearance-forms",
  "jlptLevel": "N4",
  "grammarPoints": [
    "そう・よう・みたい・らしい"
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
