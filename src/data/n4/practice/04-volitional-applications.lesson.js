// JLPT N4 Lesson Module
export const lesson = {
  "id": "n4-volitional-applications",
  "number": 4,
  "title": "JLPT N4: Volitional Form (意向形: Conversational Will & Invitations)",
  "shortTitle": "意向形 (Volitional in Conversation)",
  "category": "Volitional & Will",
  "subtitle": "Learn how to express your will or intention in Japanese using the volitional form — a key grammar point for natural conversation at the N4 level.",
  "formula": "Group 1: -u → -ou | Group 2: -ru → -you | Group 3: しよう / こよう",
  "description": "The volitional form (意向形 ikoukei) is the plain-form equivalent of 〜ましょう (\"let's...\"). In natural daily conversations with friends and peers, it is used to propose activities enthusiastically (帰ろう！ \"Let's go home!\") or declare spontaneous personal resolutions. Combined with 〜と思っています, it conveys personal plans and intentions.",
  "sections": [
    {
      "title": "1. Formation by Verb Group",
      "content": "• Group 1 (-u verbs): Change the last -u sound to -ou\n  - 行く → 行こう (ikou)\n  - 飲む → 飲もう (nomou)\n  - 急ぐ → 急ごう (isogou)\n  - 話す → 話そう (hanasou)\n  - 帰る → 帰ろう (kaerou)\n\n• Group 2 (-ru verbs): Replace -ru with -you\n  - 食べる → 食べよう (tabeyou)\n  - 見る → 見よう (miyou)\n  - 覚える → 覚えよう (oboeyou)\n\n• Irregular Group 3:\n  - する → しよう (shiyou)\n  - 来る (くる) → 来よう (こよう / koyou)",
      "table": {
        "headers": ["Verb Group", "Dictionary Form", "Volitional Form", "Example"],
        "rows": [
          ["Group 1 (-u)", "行く / 急ぐ", "行こう / 急ごう", "そろそろ 帰ろう"],
          ["Group 2 (-ru)", "食べる / 見る", "食べよう / 見よう", "映画を 見よう"],
          ["Group 3 (Irregular)", "する / 来る", "しよう / 来よう (こよう)", "いっしょに しよう"]
        ]
      },
      "examples": [
        {
          "jp": "時間が ないので、 急ごう！",
          "romaji": "Jikan ga nai node, isogou!",
          "en": "We don't have time, so let's hurry!"
        },
        {
          "jp": "もう 9時だよ。 早く 帰ろう！",
          "romaji": "Mou ku-ji da yo. Hayaku kaerou!",
          "en": "It's already 9:00. Let's head home!"
        },
        {
          "jp": "週末は 新しい レストランに 行こうと 思っています。",
          "romaji": "Shuumatsu wa atarashii resutoran ni ikou to omotte imasu.",
          "en": "I am thinking of going to a new restaurant this weekend."
        }
      ]
    },
    {
      "title": "2. ～ようとする (Attempt / About to) vs. ～てみる (Try Experience)",
      "content": "• [Volitional] + とする: Expresses making an effort to do something (often unsuccessfully) or being on the very verge of an action (電車に乗ろうとしたとき、ドアが閉まった = Just as I tried to get on the train, the doors closed).\n• [Verb-て] + みる: Expresses trying something out to see what it is like or what happens (日本の納豆を食べてみました = I tried eating Japanese natto).",
      "table": {
        "headers": ["Pattern", "Formation", "Meaning / Nuance", "Example"],
        "rows": [
          ["V-ようとする", "Volitional + とする", "Attempt / Be about to do", "出かけようとしたら、雨が降ってきた"],
          ["V-てみる", "Te-form + みる", "Try doing to see how it is", "この靴を はいてみても いいですか"],
          ["V-ようと思う", "Volitional + と思う", "Spontaneous decision right now", "そろそろ 帰ろうと 思います"],
          ["V-ようと思っている", "Volitional + と思っている", "Ongoing plan decided earlier", "来年 京都へ 行こうと 思っています"]
        ]
      },
      "examples": [
        {
          "jp": "出かけよう と した とき、 電話が かかってきました。",
          "romaji": "Dekakeyou to shita toki, denwa ga kakatte kimashita.",
          "en": "Just as I was about to go out, the phone rang."
        },
        {
          "jp": "おいしそうなので、 一度 食べてみます。",
          "romaji": "Oishisou na node, ichido tabete mimasu.",
          "en": "Since it looks delicious, I will try eating it once."
        }
      ]
    }
  ],
  "quiz": [
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct volitional form: \"We don't have time, so let's hurry!\"",
      "question": "時間がないので、＿＿＿！",
      "options": [
        "急ぎよう",
        "急ごう",
        "急ぎう",
        "急ごよう"
      ],
      "correctAnswer": 1,
      "explanation": "急ぐ is Group 1: change -gu to -gou → 急ごう (isogou).",
      "romaji": "Jikan ga nai node, ___!",
      "romajiOptions": [
        "isogiyou",
        "isogou",
        "isogiu",
        "isogoyou"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct volitional form: \"It's already 9:00. Let's go home!\"",
      "question": "もう９時だよ。＿＿＿！",
      "options": [
        "帰れよう",
        "帰りよう",
        "帰ろう",
        "帰れう"
      ],
      "correctAnswer": 2,
      "explanation": "帰る is a Group 1 consonant verb: -ru changes to -rou → 帰ろう (kaerou).",
      "romaji": "Mou ku-ji da yo. ___!",
      "romajiOptions": [
        "kaereyou",
        "kaeriyou",
        "kaerou",
        "kaereu"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the right pattern for 'I will try eating natto (to see what it tastes like)':",
      "question": "おいしいか どうか、 一度 ＿＿＿。",
      "options": [
        "食べてみます",
        "食べようとします",
        "食べておきます",
        "食べてしまいます"
      ],
      "correctAnswer": 0,
      "explanation": "V-てみます means trying something out to experience/see what it's like. ～ようとします means attempting an action or being on the verge of doing it.",
      "romaji": "Oishii ka dou ka, ichido ___.",
      "romajiOptions": [
        "tabete mimasu",
        "tabeyou to shimasu",
        "tabete okimasu",
        "tabete shimaimasu"
      ]
    },
    {
      "type": "fill-blank",
      "prompt": "Complete the sentence ('Just as I was about to go out, the phone rang'):",
      "sentence": "出かけ＿＿＿したとき、 電話が かかってきました。",
      "blankWord": "ようと",
      "options": [
        "ようと",
        "てみ",
        "ながら",
        "たばかり"
      ],
      "correctAnswer": 0,
      "explanation": "Volitional + とする (出かけようとしたとき) expresses being about to do / attempting an action.",
      "romaji": "Dekake___ shita toki, denwa ga kakatte kimashita."
    },
    {
      "type": "word-bank",
      "prompt": "Build the sentence: \"I am thinking of going to Kyoto this weekend.\"",
      "chips": [
        "週末は",
        "京都へ",
        "行こうと",
        "思っています"
      ],
      "correctOrder": [
        "週末は",
        "京都へ",
        "行こうと",
        "思っています"
      ],
      "explanation": "[Volitional 行こう] + と思っています expresses an ongoing personal plan."
    }
  ]
};

export const lessonMeta = {
  "id": "n4-volitional-applications",
  "jlptLevel": "N4",
  "grammarPoints": [
    "意向形 (Volitional in Conversation)"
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
