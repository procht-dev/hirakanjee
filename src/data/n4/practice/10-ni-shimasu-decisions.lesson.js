// JLPT N4 Lesson Module
export const lesson = {
  "id": "n4-ni-shimasu-decisions",
  "number": 10,
  "title": "JLPT N4: ～にします (Expressing Decisions & Choices)",
  "shortTitle": "～にします (~ni shimasu)",
  "category": "Decisions & Choices",
  "subtitle": "Learn how to express decisions or choices politely using ni shimasu — perfect for daily life and business settings.",
  "formula": "Noun / [Particle + Noun] + に します / に しましょう",
  "description": "〜にします expresses choosing or settling on an option from a set of alternatives. It is essential when placing orders at restaurants, scheduling meetings, choosing travel destinations, or making business agreements.",
  "sections": [
    {
      "title": "1. Daily Use Cases for ～にします & Related Decision Patterns",
      "content": "• Ordering food / drinks (replaces を!):\n  - Q: 飲み物は何にしますか。 (What will you have to drink?)\n  - A: オレンジジュースにします。 (I'll have orange juice.) — Note: NEVER say コーヒーをにします!\n\n• Scheduling and appointments:\n  - Q: 会議は何時からにしましょうか。 (What time shall we start the meeting?)\n  - A: 10時からにしましょう。 (Let's make it from 10:00.)",
      "table": {
        "headers": ["Pattern", "Function", "Example", "Meaning"],
        "rows": [
          ["Noun + にします", "Making a choice / ordering", "コーヒーに します", "I'll have coffee"],
          ["Noun + にしますか", "Asking someone's choice", "飲み物は 何に しますか", "What will you have to drink?"],
          ["Noun + になります", "Total / result (not personal choice)", "全部で 1,000円に なります", "The total comes to 1,000 yen"],
          ["V-dict + ことにします", "Deciding on a personal action", "毎日 走る ことに しました", "I decided to run every day"]
        ]
      },
      "examples": [
        {
          "jp": "飲み物は 何に しますか。 ― オレンジジュースに します。",
          "romaji": "Nomimono wa nani ni shimasu ka. - Orenji juusu ni shimasu.",
          "en": "What will you have to drink? - I'll decide on orange juice."
        },
        {
          "jp": "会議は 何時からに しましょうか。 ― 10時からに しましょう。",
          "romaji": "Kaigi wa nan-ji kara ni shimashou ka. - Juu-ji kara ni shimashou.",
          "en": "What time shall we make the meeting? - Let's make it from 10:00."
        },
        {
          "jp": "今日の 昼ご飯は ラーメンに します。",
          "romaji": "Kyou no hirugohan wa raamen ni shimasu.",
          "en": "I'll decide on ramen for today's lunch."
        }
      ]
    }
  ],
  "quiz": [
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct form when ordering at a restaurant: \"I will have coffee.\"",
      "question": "レストランで注文するとき：「コーヒー＿＿＿。」",
      "options": [
        "します",
        "にします",
        "になります",
        "でします"
      ],
      "correctAnswer": 1,
      "explanation": "Noun + にします expresses choosing an option (replacing を): コーヒーにします.",
      "romaji": "Resutoran de chuumon suru toki: \"Koohii ___.\"",
      "romajiOptions": [
        "shimasu",
        "ni shimasu",
        "ni narimasu",
        "de shimasu"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct particle combo: \"Let's make the meeting from 3:00.\"",
      "question": "「会議は何時にしましょうか。」「３時＿＿＿にしましょう。」",
      "options": [
        "から",
        "からに",
        "にから",
        "でに"
      ],
      "correctAnswer": 1,
      "explanation": "Time starting point + にしましょう: ３時からにしましょう.",
      "romaji": "\"Kaigi wa nan-ji ni shimashou ka.\" \"San-ji ___ ni shimashou.\"",
      "romajiOptions": [
        "kara",
        "kara ni",
        "ni kara",
        "de ni"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose between personal decision (にします) and resulting total (になります): \"The total comes to 1,200 yen.\"",
      "question": "全部で 1,200円＿＿＿。",
      "options": [
        "になります",
        "にします",
        "をします",
        "でなります"
      ],
      "correctAnswer": 0,
      "explanation": "An objective total or outcome not chosen by personal preference uses ～になります (1,200円になります), whereas ～にします expresses personal choice.",
      "romaji": "Zenbu de sen-nihyaku-en ___.",
      "romajiOptions": [
        "ni narimasu",
        "ni shimasu",
        "o shimasu",
        "de narimasu"
      ]
    },
    {
      "type": "fill-blank",
      "prompt": "Complete the personal resolution (\"I decided to study Japanese every day\"):",
      "sentence": "毎日 日本語を 勉強する ＿＿＿。",
      "blankWord": "ことにしました",
      "options": [
        "ことにしました",
        "になりました",
        "にしました",
        "と思いました"
      ],
      "correctAnswer": 0,
      "explanation": "Deciding to perform an action (Verb dictionary form) uses [V-dict + ことにしました] (vs. Noun + にします).",
      "romaji": "Mainichi nihongo o benkyou suru ___."
    },
    {
      "type": "word-bank",
      "prompt": "Build the sentence: \"I'll have ramen for today's lunch.\"",
      "chips": [
        "今日の",
        "昼ご飯は",
        "ラーメン",
        "にします"
      ],
      "correctOrder": [
        "今日の",
        "昼ご飯は",
        "ラーメン",
        "にします"
      ],
      "explanation": "[Topic は] [Choice Noun] + にします."
    }
  ]
};

export const lessonMeta = {
  "id": "n4-ni-shimasu-decisions",
  "jlptLevel": "N4",
  "grammarPoints": [
    "～にします (~ni shimasu)"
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
