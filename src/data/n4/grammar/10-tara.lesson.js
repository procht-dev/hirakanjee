// JLPT N4 Lesson Module
export const lesson = {
  "id": "tara-conditional",
  "number": 10,
  "title": "JLPT N4: ～たら (Conditional: \"If / When / After\")",
  "shortTitle": "～たら (~tara)",
  "category": "Conditionals",
  "subtitle": "Practice conditional sentences with ～たら (“if / when”) — a core JLPT N4 structure.",
  "formula": "Ta-form + ら (V-たら, A-かったら, Na/N-だったら)",
  "description": "The most common and versatile conditional in spoken Japanese. Expresses condition (\"if\") and temporal sequence (\"when / after X happens, then Y\").",
  "sections": [
    {
      "title": "1. Formation and Flexibility of ～たら",
      "content": "Take the plain past (Ta-form) and add ら.\n\n• いきます → いった → いったら (If/when I go)\n• いい → よかった → よかったら (If it is good / if you'd like)\n• あめです → あめだった → あめだったら (If it rains)",
      "table": {
        "headers": ["Category", "Base Form", "Plain Past (Ta-form)", "～たら Form"],
        "rows": [
          ["Verb (Affirmative)", "行く / 食べる", "行った / 食べた", "行ったら / 食べたら"],
          ["Verb (Negative)", "行かない", "行かなかった", "行かなかったら"],
          ["I-adjective", "高い / いい", "高かった / よかった", "高かったら / よかったら"],
          ["Na-adj / Noun", "暇 / 雨", "暇だった / 雨だった", "暇だったら / 雨だったら"]
        ]
      },
      "examples": [
        {
          "jp": "あめが ふったら、うちに います。",
          "romaji": "Ame ga futtara, uchi ni imasu.",
          "en": "If it rains, I will stay home."
        },
        {
          "jp": "じかんが あったら、えいがを みましょう。",
          "romaji": "Jikan ga attara, eiga o mimashou.",
          "en": "If there is time, let’s watch a movie."
        }
      ]
    }
  ],
  "quiz": [
    {
      "type": "multiple-choice",
      "prompt": "Form the conditional \"If you drink alcohol\":",
      "question": "おさけを ＿＿＿、くるまを うんてんしてはいけません。",
      "options": [
        "のんだら",
        "のめば",
        "のむと",
        "のむなら"
      ],
      "correctAnswer": 0,
      "explanation": "のんだら is the natural Ta-form conditional for an event condition.",
      "romaji": "Osake o ___, kuruma o unten shite wa ikemasen.",
      "romajiOptions": [
        "nondara",
        "nomeba",
        "nomu to",
        "nomu nara"
      ]
    },
    {
      "type": "fill-blank",
      "prompt": "Fill in the blank (\"when you arrive at the station\"): ",
      "sentence": "駅に着い___、電話してください。",
      "blankWord": "たら",
      "options": [
        "たら",
        "なら",
        "ても",
        "ので"
      ],
      "correctAnswer": 0,
      "explanation": "駅に着いたら、電話してください: 'When/after you arrive at the station, please call me.'",
      "romaji": "Eki ni tsui___, denwa shite kudasai."
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the conditional that allows a polite request after an action: \"When you get home, please call me.\"",
      "question": "うちに ＿＿＿、すぐ でんわして ください。",
      "options": [
        "かえったら",
        "かえれば",
        "かえると",
        "かえるなら"
      ],
      "correctAnswer": 0,
      "explanation": "With an action verb followed by a request (～てください), use ～たら (かえったら). ～と and ～ば cannot precede commands/requests with action verbs.",
      "romaji": "Uchi ni ___, sugu denwa shite kudasai.",
      "romajiOptions": [
        "kaettara",
        "kaereba",
        "kaeru to",
        "kaeru nara"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Which conditional can freely be followed by commands, requests, or invitations even with action verbs?",
      "question": "Which conditional can freely be followed by commands, requests, or invitations even with action verbs?",
      "options": [
        "～ば",
        "～と",
        "～たら",
        "～ながら"
      ],
      "correctAnswer": 2,
      "explanation": "～たら is the most versatile conditional and can freely pair with requests (～てください), invitations (～ましょう), and commands even after action verbs.",
      "romajiOptions": [
        "~ba",
        "~to",
        "~tara",
        "~nagara"
      ]
    },
    {
      "type": "word-bank",
      "prompt": "Build the sentence: \"When your homework is done, you may play.\"",
      "chips": [
        "宿題が",
        "終わったら",
        "遊んで",
        "いいですよ"
      ],
      "correctOrder": [
        "宿題が",
        "終わったら",
        "遊んで",
        "いいですよ"
      ],
      "explanation": "Structure: [Condition ～たら] [Permission ～ていいですよ]."
    }
  ]
};

export const lessonMeta = {
  "id": "tara-conditional",
  "jlptLevel": "N4",
  "grammarPoints": [
    "～たら (~tara)"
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
