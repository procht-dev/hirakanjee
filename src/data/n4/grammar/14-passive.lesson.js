// JLPT N4 Lesson Module
export const lesson = {
  "id": "passive-ukemi",
  "number": 14,
  "title": "JLPT N4: 受身（うけみ） Passive Voice",
  "shortTitle": "受身（うけみ） Passive",
  "category": "Verb Voice",
  "subtitle": "Master the Japanese passive form to describe actions done to the subject.",
  "formula": "Group 1: -u → -areru / Group 2: -ru → -rareru / される・こられる",
  "description": "Use passive voice when the subject is acted upon by another person, or to express suffering/annoyance (meiwaku ukemi).",
  "sections": [
    {
      "title": "1. Conjugating Passive Verbs & Key Passive Types",
      "content": "• Group 1 (-u → -areru): ふむ → ふまれる (be stepped on), ほめる → ほめられる (be praised).\n  - CRITICAL -u Exception: Verbs ending in -う change to -わ before れる (NOT -あ): 買う → 買われる (kawareru), 言う → 言われる (iwareru).\n• Group 2 (-ru → -rareru): 食べる → 食べられる.\n• Group 3: する → される, 来る → 来られる (korareru).\n• Suffering Passive (迷惑受身): [Victim] は [Agent] に [Object] を [V-passive] (e.g. 私はどろぼうに財布を盗まれました = I had my wallet stolen).\n• Creator Passive (～によって): Historical works, inventions, and art use [Creator] によって + Passive.",
      "table": {
        "headers": ["Type / Group", "Dictionary Form", "Passive Form", "Example"],
        "rows": [
          ["Group 1 (regular)", "踏む (fumu)", "踏まれる (fumareru)", "足を踏まれました"],
          ["Group 1 (-u → -wa)", "買う / 言う", "買われる / 言われる", "先生に言われました"],
          ["Group 2", "食べる (taberu)", "食べられる (taberareru)", "魚を食べられました"],
          ["Group 3", "する / 来る", "される / 来られる", "友達に来られました"],
          ["Creator (によって)", "書く (kaku)", "書かれる (kakareru)", "この本は有名な作家によって書かれました"]
        ]
      },
      "examples": [
        {
          "jp": "わたしは せんせいに ほめられました。",
          "romaji": "Watashi wa sensei ni homeraremashita.",
          "en": "I was praised by the teacher."
        },
        {
          "jp": "でんしゃで あしを ふまれました。",
          "romaji": "Densha de ashi o fumaremashita.",
          "en": "My foot was stepped on in the train."
        }
      ]
    }
  ],
  "quiz": [
    {
      "type": "multiple-choice",
      "prompt": "Choose the passive form: \"I was scolded by mother.\"",
      "question": "ははに ＿＿＿。",
      "options": [
        "しかりました",
        "しかられました",
        "しかせました",
        "しからせました"
      ],
      "correctAnswer": 1,
      "explanation": "しかる → しかられる (shikararemashita = was scolded).",
      "romaji": "Haha ni ___.",
      "romajiOptions": [
        "shikarimashita",
        "shikararemashita",
        "shikasemashita",
        "shikarasemashita"
      ]
    },
    {
      "type": "fill-blank",
      "prompt": "Fill in the blank to mark the creator in a formal passive sentence:",
      "sentence": "この本は有名な作家___書かれました。",
      "blankWord": "によって",
      "options": [
        "によって",
        "について",
        "にとって",
        "に対して"
      ],
      "correctAnswer": 0,
      "explanation": "Historical works, inventions, and creations use [Creator によって] + Passive verb (書かれました).",
      "romaji": "Kono hon wa yuumei na sakka ___ kakaremashita."
    },
    {
      "type": "multiple-choice",
      "prompt": "Analyze the passive nuance in: 先生に叱られました。",
      "question": "先生に叱られました。What nuance does this passive structure carry?",
      "options": [
        "Direct neutral passive",
        "Adversarial / suffering passive (speaker is negatively affected)",
        "Agent-less spontaneous passive",
        "Honorific respect passive"
      ],
      "correctAnswer": 1,
      "explanation": "叱られる carries the nuance of annoyance/discomfort (adversarial passive/迷惑受身).",
      "romaji": "Sensei ni shikararemashita."
    },
    {
      "type": "word-bank",
      "prompt": "Build the suffering passive sentence: \"(My) fish was eaten by the cat.\"",
      "chips": [
        "ねこに",
        "魚を",
        "食べ",
        "られました"
      ],
      "correctOrder": [
        "ねこに",
        "魚を",
        "食べ",
        "られました"
      ],
      "explanation": "Structure: [Agent に] [Victimized object を] [Verb passive]. The speaker is inconvenienced by the cat's action."
    },
    {
      "type": "multiple-choice",
      "prompt": "Who is negatively affected in: 雨に降られて、かばんが濡れた？",
      "question": "「雨に降られて、かばんが濡れた。」 Who experiences the inconvenience (suffering passive)?",
      "options": [
        "The rain",
        "The speaker",
        "The bag",
        "Nobody"
      ],
      "correctAnswer": 1,
      "explanation": "雨に降られる is the quintessential suffering passive (迷惑受身) where the speaker suffers the adversity of rain falling on them.",
      "romaji": "Ame ni furarete, kaban ga nureta."
    }
  ]
};

export const lessonMeta = {
  "id": "passive-ukemi",
  "jlptLevel": "N4",
  "grammarPoints": [
    "受身（うけみ） Passive"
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
