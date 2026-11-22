// JLPT N3 Lesson Module
export const lesson = {
  "id": "n3-grammar-change-and-habit",
  "number": 14,
  "title": "JLPT N3 Grammar: Change & Decisions (~ようになる, ~ようにする, ~ことになる, ~ことにする)",
  "shortTitle": "Change & Decisions (~ようになる, ~ようにする, etc.)",
  "category": "Change & Decision",
  "subtitle": "Distinguish gradual habit formation, conscious effort, external organizational decisions, and personal resolutions.",
  "formula": "V-(辞書形/ない形) + ように(なる/する) • V-(辞書形/ない形) + ことに(なる/する)",
  "description": "Master four essential N3 expressions of transformation and agency: ～ようになる (natural transition of ability/habit), ～ようにする (deliberate ongoing effort), ～ことになる (externally determined arrangement), and ～ことにする (deliberate personal resolution).",
  "sections": [
    {
      "title": "1. ～ようになる vs. ～ようにする (Natural Shift vs. Conscious Habit)",
      "content": "• ～ようになる describes a gradual shift in ability or circumstance from 'cannot' to 'can' (or vice-versa), often paired with potential verbs.\n• ～ようにする expresses that the speaker is actively making an effort or trying to establish a recurring habit.",
      "table": {
        "headers": ["Grammar Pattern", "Volition / Effort", "Typical Pairing", "Key Meaning"],
        "rows": [
          ["～ようになる", "Natural / spontaneous change", "Potential verbs (話せる)", "Came to be able to / started to"],
          ["～ようにする", "Deliberate conscious effort", "Present progressive (～している)", "Make an effort to / make a rule to"]
        ]
      },
      "examples": [
        {
          "jp": "日本語でニュースが読めるようになりました。",
          "romaji": "Nihongo de nyuusu ga yomeru you ni narimashita.",
          "en": "I have reached the point where I can read news in Japanese (natural progress)."
        },
        {
          "jp": "健康のために、毎日野菜を食べるようにしています。",
          "romaji": "Kenkou no tame ni, mainichi yasai o taberu you ni shite imasu.",
          "en": "For my health, I make an ongoing effort to eat vegetables every day."
        }
      ]
    },
    {
      "title": "2. ～ことになる vs. ～ことにする (External Decision vs. Personal Choice)",
      "content": "• ～ことになる describes an arrangement, outcome, or rule decided by external circumstances, company policy, or fate—without centering personal agency.\n• ～ことにする marks a conscious decision made by the speaker themselves.",
      "table": {
        "headers": ["Grammar Pattern", "Decision Source", "Nuance", "Example"],
        "rows": [
          ["～ことになる", "External / Organization / Rules", "It has been decided that...", "来月、転勤することになった"],
          ["～ことにする", "Speaker's own volition", "I decided to...", "タバコをやめることにした"]
        ]
      },
      "examples": [
        {
          "jp": "来月から大阪支社へ転勤することになりました。",
          "romaji": "Raigetsu kara Oosaka shisha e tenkin suru koto ni narimashita.",
          "en": "It has been decided that I will transfer to the Osaka branch next month (company order)."
        },
        {
          "jp": "体調が良くないので、今日は早く寝ることにしました。",
          "romaji": "Taichou ga yoku nai node, kyou wa hayaku neru koto ni shimashita.",
          "en": "Since I'm not feeling well, I decided to go to bed early today (personal choice)."
        }
      ]
    },
    {
      "title": "3. Four-Way Mastery Matrix",
      "content": "Quick decision matrix:\n• Nature/Capacity changed? → ように ＋ なる\n• Mindful habit tried? → ように ＋ する\n• Company/Others decided? → ことに ＋ なる\n• Personal resolution made? → ことに ＋ する",
      "table": {
        "headers": ["Target Pattern", "Agency", "Context", "Core Formula"],
        "rows": [
          ["～ようになる", "Spontaneous growth", "Acquired fluency / taste", "V-辞書形 + ようになる"],
          ["～ようにする", "Deliberate habit", "Diet, punctuality, study", "V-辞書形 + ようにする"],
          ["～ことになる", "External rule/result", "Transfers, schedules, laws", "V-辞書形 + ことになる"],
          ["～ことにする", "Personal resolution", "New Year goals, budgets", "V-辞書形 + ことにする"]
        ]
      },
      "examples": [
        {
          "jp": "子供のころは嫌いだったが、刺身が食べられるようになった。",
          "romaji": "Kodomo no koro wa kirai datta ga, sashimi ga taberareru you ni natta.",
          "en": "I hated it when I was a kid, but I came to be able to eat sashimi."
        }
      ]
    }
  ],
  "quiz": [
    {
      "type": "fill-blank",
      "prompt": "Fill in the blank (\"came to be able to do well\"): ",
      "sentence": "練習したら、うまくできる___なりました。",
      "blankWord": "ように",
      "options": [
        "ように",
        "ことに",
        "ために",
        "とおりに"
      ],
      "correctAnswer": 0,
      "explanation": "Potential verb + ようになる expresses acquiring a new ability through practice or time.",
      "romaji": "Renshuu shitara, umaku dekiru ___ narimashita."
    },
    {
      "type": "fill-blank",
      "prompt": "Fill in the blank (\"making a conscious effort to jog\"): ",
      "sentence": "毎朝ジョギングする___しています。",
      "blankWord": "ように",
      "options": [
        "ように",
        "ことに",
        "ために",
        "そうに"
      ],
      "correctAnswer": 0,
      "explanation": "～ようにしている expresses making a continuous, conscious effort to maintain a good habit.",
      "romaji": "Maiasa jogingu suru ___ shite imasu."
    },
    {
      "type": "multiple-choice",
      "prompt": "Contrast ようになる vs ようにする:",
      "question": "Between ようになる and ようにする, which explicitly denotes conscious deliberate effort by the speaker?",
      "options": [
        "ようにする (conscious effort/habit)",
        "ようになる (natural change of capacity)",
        "Both express natural changes without effort",
        "Neither involves effort"
      ],
      "correctAnswer": 0,
      "explanation": "ようにする indicates mindful, intentional effort ('make it a point to...'), whereas ようになる highlights the transition itself."
    },
    {
      "type": "fill-blank",
      "prompt": "Fill in the blank (company arrangement / external decision): ",
      "sentence": "来月大阪に引っ越す___なった。",
      "blankWord": "ことに",
      "options": [
        "ことに",
        "ように",
        "はず",
        "わけ"
      ],
      "correctAnswer": 0,
      "explanation": "～ことになった indicates that a schedule or decision was determined externally (e.g. by work or circumstances).",
      "romaji": "Raigetsu Oosaka ni hikkosu ___ natta."
    },
    {
      "type": "fill-blank",
      "prompt": "Fill in the blank (personal resolution): ",
      "sentence": "今年からお酒をやめる___した。",
      "blankWord": "ことに",
      "options": [
        "ことに",
        "ように",
        "はず",
        "つもり"
      ],
      "correctAnswer": 0,
      "explanation": "～ことにした expresses a personal resolution or deliberate choice made by the speaker.",
      "romaji": "Kotoshi kara osake o yameru ___ shita."
    },
    {
      "type": "word-bank",
      "prompt": "Build the sentence: \"I became able to speak Japanese.\"",
      "chips": [
        "日本語が",
        "話せる",
        "ように",
        "なりました"
      ],
      "correctOrder": [
        "日本語が",
        "話せる",
        "ように",
        "なりました"
      ],
      "explanation": "Structure: [Topic/Object が] [Potential verb] [ように] [なりました]."
    }
  ]
};

export const lessonMeta = {
  "id": "n3-grammar-change-and-habit",
  "jlptLevel": "N3",
  "grammarPoints": [
    "～ようになる",
    "～ようにする",
    "～ことになる",
    "～ことにする"
  ],
  "generationConfig": {
    "sentenceTemplates": [],
    "vocabularyScope": [
      "n3"
    ],
    "difficulty": "intermediate"
  }
};

export default lesson;
