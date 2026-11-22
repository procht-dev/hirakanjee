// JLPT N4 Lesson Module
export const lesson = {
  "id": "to-conditional",
  "number": 12,
  "title": "JLPT N4: ～と (Natural & Habitual Results)",
  "shortTitle": "～と (~to)",
  "category": "Conditionals",
  "subtitle": "Understand how to describe natural or habitual results using ～と.",
  "formula": "Dictionary form + と",
  "description": "Expresses automatic, natural consequences, directions, and machine operations (\"Whenever X happens, Y inevitably follows\"). Cannot have requests or invitations in the second clause.",
  "sections": [
    {
      "title": "1. Inevitable Consequences with ～と",
      "content": "Used for:\n1. Machine operations: ボタンを おすと、きっぷが でます。(Press button → ticket comes out).\n2. Directions: まっすぐ いくと、みぎに あります。(Go straight → it is on the right).\n3. Natural laws: はるに なると、さくらが さきます。(When spring comes → cherry blossoms bloom).\n4. Negative necessity (～ないと): 早く 行かないと、間に合いません。(If we don't go early, we won't make it in time).",
      "table": {
        "headers": ["Use Case", "Pattern", "Example", "Meaning"],
        "rows": [
          ["Machine Operation", "V-dict + と", "スイッチを 入れると、つきます", "When you turn on the switch, it turns on"],
          ["Directions", "V-dict + と", "まっすぐ 行くと、駅があります", "If you go straight, there is a station"],
          ["Natural Law", "V-dict + と", "冬に なると、雪が 降ります", "When winter comes, it snows"],
          ["Negative Warning", "V-ない + と", "急がないと、遅れますよ", "If you don't hurry, you'll be late"]
        ]
      },
      "examples": [
        {
          "jp": "この ボタンを おすと、ドアが あきます。",
          "romaji": "Kono botan o osu to, doa ga akimasu.",
          "en": "When you press this button, the door opens."
        },
        {
          "jp": "はるに なると、あたたかくなります。",
          "romaji": "Haru ni naru to, atatakaku narimasu.",
          "en": "When spring comes, it becomes warm."
        }
      ]
    }
  ],
  "quiz": [
    {
      "type": "multiple-choice",
      "prompt": "Choose the connector: \"Turn right, and you will see the station.\"",
      "question": "みぎへ まがる＿＿＿、えきが あります。",
      "options": [
        "と",
        "のに",
        "ので",
        "から"
      ],
      "correctAnswer": 0,
      "explanation": "Giving physical directions uses Dictionary form + と.",
      "romaji": "Migi e magaru ___, eki ga arimasu.",
      "romajiOptions": [
        "to",
        "noni",
        "node",
        "kara"
      ]
    },
    {
      "type": "fill-blank",
      "prompt": "Fill in the blank (natural consequence):",
      "sentence": "春になる___、花が咲きます。",
      "blankWord": "と",
      "options": [
        "と",
        "ても",
        "のに",
        "から"
      ],
      "correctAnswer": 0,
      "explanation": "春になると、花が咲きます: Natural and inevitable outcome (When spring comes, flowers bloom).",
      "romaji": "Haru ni naru ___, hana ga sakimasu."
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the best conditional for geographic directions:",
      "question": "右に曲がる___、郵便局があります。",
      "options": [
        "と",
        "のに",
        "ので",
        "ても"
      ],
      "correctAnswer": 0,
      "explanation": "Directions describing inevitable findings routinely use Dictionary form + と.",
      "romaji": "Migi ni magaru ___, yuubinkyoku ga arimasu.",
      "romajiOptions": [
        "to",
        "noni",
        "node",
        "temo"
      ]
    },
    {
      "type": "error-hunt",
      "prompt": "Which sentence misuses the ～と conditional?",
      "options": [
        "雨が降ると、洪水になる",
        "駅に着くと、電話してください",
        "ボタンを押すと画面が変わる",
        "春になると暖かくなる"
      ],
      "correctAnswer": 1,
      "explanation": "～と cannot be followed by a request, command, or invitation (～てください). Say 「駅に着いたら、電話してください」.",
      "romajiOptions": [
        "Ame ga furu to, kouzui ni naru",
        "Eki ni tsuku to, denwa shite kudasai",
        "Botan o osu to gamen ga kawaru",
        "Haru ni naru to atatakaku naru"
      ]
    },
    {
      "type": "word-bank",
      "prompt": "Build the sentence: \"When you push this button, the door opens.\"",
      "chips": [
        "このボタンを",
        "押す",
        "と",
        "ドアが",
        "開きます"
      ],
      "correctOrder": [
        "このボタンを",
        "押す",
        "と",
        "ドアが",
        "開きます"
      ],
      "explanation": "Structure: [Action: Dictionary Form] と [Automatic Consequence]."
    }
  ]
};

export const lessonMeta = {
  "id": "to-conditional",
  "jlptLevel": "N4",
  "grammarPoints": [
    "～と (~to)"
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
