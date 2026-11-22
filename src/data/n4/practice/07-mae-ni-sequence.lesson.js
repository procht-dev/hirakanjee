// JLPT N4 Lesson Module
export const lesson = {
  "id": "n4-mae-ni-sequence",
  "number": 7,
  "title": "JLPT N4: ～まえに (Before Doing & Action Sequencing)",
  "shortTitle": "～まえに (~mae ni)",
  "category": "Action Sequencing",
  "subtitle": "Study how to connect actions in sequence using mae ni (“before doing”), a basic yet frequently used grammar structure.",
  "formula": "Verb [Dictionary Form] + 前に | Noun + の + 前に",
  "description": "〜まえに indicates that an action or event takes place before another action. GOLDEN GRAMMAR RULE: The verb preceding 前に must ALWAYS be in dictionary form (non-past plain form), even if the main sentence describes an action that happened in the past! (e.g. 映画を見る前に食事をしました, NOT 見た前に).",
  "sections": [
    {
      "title": "1. Rules and Formations for ～前に",
      "content": "• [Verb Dictionary Form] + 前に (まえに)\n  - 寝る前に (before sleeping)\n  - 出かける前に (before heading out)\n  - 食べる前に (before eating)\n\n• [Noun] + の + 前に\n  - 会議の前に (before the meeting)\n  - 旅行の前に (before the trip)\n  - 食事の前に (before the meal)\n\nWatch out for common mistakes:\n✕ 映画を見た前に食事をしました\n○ 映画を見る前に食事をしました (Always use dictionary form!)",
      "table": {
        "headers": ["Preceding Element", "Connection", "Example", "Meaning"],
        "rows": [
          ["Action Verb", "Dictionary Form + 前に", "寝る 前に 歯を みがきます", "I brush my teeth before sleeping"],
          ["Noun", "Noun + の + 前に", "会議の 前に 資料を 読みます", "I read handouts before the meeting"],
          ["Time Duration", "Duration + 前に", "3年 前に 日本へ 来ました", "I came to Japan 3 years ago"]
        ]
      },
      "examples": [
        {
          "jp": "美容院に 行く 前に ネットで 予約を しました。",
          "romaji": "Biyouin ni iku mae ni netto de yoyaku o shimashita.",
          "en": "Before going to the hair salon, I made a reservation online."
        },
        {
          "jp": "日本に 来る 前に 1年間 日本語を 勉強しました。",
          "romaji": "Nihon ni kuru mae ni ichi-nenkan nihongo o benkyou shimashita.",
          "en": "Before coming to Japan, I studied Japanese for one year."
        },
        {
          "jp": "映画を 見る 前に 食事を しましょう。",
          "romaji": "Eiga o miru mae ni shokuji o shimashou.",
          "en": "Let's have a meal before watching the movie."
        },
        {
          "jp": "寝る 前に いつも 歯を みがきます。",
          "romaji": "Neru mae ni itsumo ha o migakimasu.",
          "en": "I always brush my teeth before going to sleep."
        }
      ]
    },
    {
      "title": "2. Time Sequence & Simultaneity: ～あとで vs. ～ながら vs. ～間に",
      "content": "• ～前に (Dict + 前に) vs. ～あとで (Ta-form + あとで) vs. ～てから (Te-form + から): Always use Dictionary form before 前に, and Ta-form before あとで.\n• ～ながら (Verb-stem + ながら): ONE person doing TWO actions at the exact same time (音楽を聴きながら勉強する = study while listening to music; main action comes second).\n• ～間に (Dict / ている / ない + 間に / N + の + 間に): Action B occurs within the time window of State A (allows DIFFERENT subjects: 子供が寝ている間に掃除する = clean while the child is sleeping).",
      "table": {
        "headers": ["Pattern", "Verb Form Before", "Subjects", "Example", "Meaning"],
        "rows": [
          ["～前に", "Dictionary form", "Same / Diff", "寝る 前に 本を 読みます", "Before sleeping, I read"],
          ["～あとで", "Ta-form (past)", "Same / Diff", "仕事が 終わった あとで 飲みます", "After work finishes, I drink"],
          ["～ながら", "Masu-stem", "Strictly SAME", "歩きながら 話しましょう", "Let's talk while walking"],
          ["～間に", "ている / Dict / ない", "Same / Diff", "留守の 間に 荷物が 届いた", "A parcel arrived while away"]
        ]
      },
      "examples": [
        {
          "jp": "コーヒーを 飲みながら、 新聞を 読みます。",
          "romaji": "Koohii o nominagara, shinbun o yomimasu.",
          "en": "I read the newspaper while drinking coffee."
        },
        {
          "jp": "赤ちゃんが 寝ている 間に、 料理を 作ります。",
          "romaji": "Akachan ga nete iru aida ni, ryouri o tsukurimasu.",
          "en": "While the baby is sleeping, I make dinner."
        }
      ]
    }
  ],
  "quiz": [
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct form: \"Before going to the hair salon, I made an online reservation.\"",
      "question": "美容院に＿＿＿前にネットで予約をしました。",
      "options": [
        "行く",
        "行った",
        "行くの",
        "行ったの"
      ],
      "correctAnswer": 0,
      "explanation": "Before 前に, the verb is strictly dictionary form: 行く前に.",
      "romaji": "Biyouin ni ___ mae ni netto de yoyaku o shimashita.",
      "romajiOptions": [
        "iku",
        "itta",
        "iku no",
        "itta no"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct form: \"Before coming to Japan, I studied Japanese for one year.\"",
      "question": "日本に＿＿＿前に1年間日本語を勉強しました。",
      "options": [
        "来た",
        "来る",
        "来たの",
        "来るの"
      ],
      "correctAnswer": 1,
      "explanation": "Always use dictionary form before 前に: 来る (kuru) 前に.",
      "romaji": "Nihon ni ___ mae ni ichi-nenkan nihongo o benkyou shimashita.",
      "romajiOptions": [
        "kita",
        "kuru",
        "kita no",
        "kuru no"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Complete the sentence with ～あとで (\"After work finishes, let's go for a drink\"):",
      "question": "仕事が ＿＿＿ あとで、 飲みに行きましょう。",
      "options": [
        "終わった",
        "終わる",
        "終わって",
        "終わり"
      ],
      "correctAnswer": 0,
      "explanation": "While ～前に takes Dictionary form, ～あとで always takes the Ta-form (past plain): 終わったあとで.",
      "romaji": "Shigoto ga ___ ato de, nomi ni ikimashou.",
      "romajiOptions": [
        "owatta",
        "owaru",
        "owatte",
        "owari"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the pattern for one person doing two actions simultaneously (\"reads while drinking coffee\"):",
      "question": "コーヒーを ＿＿＿、 新聞を 読みます。",
      "options": [
        "飲みながら",
        "飲む間に",
        "飲んだあとで",
        "飲む前に"
      ],
      "correctAnswer": 0,
      "explanation": "V-masu stem + ながら (飲みながら) expresses simultaneous actions performed by the same subject.",
      "romaji": "Koohii o ___, shinbun o yomimasu.",
      "romajiOptions": [
        "nominagara",
        "nomu aida ni",
        "nonda ato de",
        "nomu mae ni"
      ]
    },
    {
      "type": "fill-blank",
      "prompt": "Complete the time-window clause with two different subjects (\"While the baby is sleeping, I make dinner\"):",
      "sentence": "赤ちゃんが 寝ている ＿＿＿、 料理を 作ります。",
      "blankWord": "間に",
      "options": [
        "間に",
        "ながら",
        "前に",
        "あとで"
      ],
      "correctAnswer": 0,
      "explanation": "When an action occurs within another ongoing state (especially with different subjects), use ～間に (寝ている間に). ～ながら requires the exact same subject.",
      "romaji": "Akachan ga nete iru ___, ryouri o tsukurimasu."
    }
  ]
};

export const lessonMeta = {
  "id": "n4-mae-ni-sequence",
  "jlptLevel": "N4",
  "grammarPoints": [
    "～まえに (~mae ni)"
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
