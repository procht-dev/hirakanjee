// JLPT N3 Lesson Module
export const lesson = {
  "id": "n3-grammar-wake-family",
  "number": 9,
  "title": "JLPT N3 Grammar: The わけ & はず Family (わけだ, わけではない, わけにはいかない, わけがない)",
  "shortTitle": "The わけ & はず Family",
  "category": "Reason & Inevitability",
  "subtitle": "Master the subtle distinctions of natural reason (わけだ), partial negation (わけではない), moral duty (わけにはいかない), and impossibility (わけがない).",
  "formula": "V/いAdj + わけ(だ/ではない/がない) • なAdj-な・N(な/という/である) + わけ • V-(辞書/ない) + わけにはいかない • 普通形(なAdj-な/N-の) + はずがない",
  "description": "Conquer one of the most heavily tested grammar families on the JLPT N3: logical deduction with わけだ, partial disclaimer with わけではない, ethical restraint with わけにはいかない, and outright impossibility with わけがない / はずがない.",
  "sections": [
    {
      "title": "1. ～わけだ (Natural Reason) vs ～わけではない (Partial Disclaimer)",
      "content": "• ～わけだ (というわけだ): \"It is natural that... / That explains why!\": A logical conclusion is reached after discovering the reason: 寒いわけだ、窓が開いている (No wonder it is cold; the window is open!).\n• ～わけではない (というわけではない): \"It does not mean that... / Not necessarily\": Partial denial that avoids extreme misunderstandings: お金があれば幸せというわけではない (Having money does not necessarily mean one is happy).",
      "table": null,
      "examples": [
        {
          "jp": "彼は日本に10年も住んでいる。だから日本語が上手なわけだ。",
          "romaji": "Kare wa Nihon ni juu-nen mo sunde iru. Dakara nihongo ga jouzu na wake da.",
          "en": "He has lived in Japan for 10 years. No wonder his Japanese is so proficient!"
        },
        {
          "jp": "料理が嫌いなわけではないが、忙しくて作る時間がない。",
          "romaji": "Ryouri ga kirai na wake dewa nai ga, isogashikute tsukuru jikan ga nai.",
          "en": "It's not that I dislike cooking, but I'm busy and lack the time to make it."
        }
      ]
    },
    {
      "title": "2. ～わけにはいかない (Social/Moral Inability) vs ～わけがない (Logical Impossibility)",
      "content": "• ～わけにはいかない: \"Cannot afford to do / Morally cannot\": Even though physically possible, social conscience, duty, or morals prevent doing it: 大事な会議だから休むわけにはいかない (It is an important meeting, so I cannot afford to be absent).\n• ～わけがない (＝はずがない): \"There is no way that / Impossible\": Strong logical conviction that something cannot be true: 彼がそんなひどいことを言うわけがない (There is no way he would say such an awful thing!).",
      "table": null,
      "examples": [
        {
          "jp": "お世話になった先輩の頼みだから、断るわけにはいかない。",
          "romaji": "Osewa ni natta senpai no tanomi dakara, kotowaru wake ni wa ikanai.",
          "en": "Since it's a request from a senior who took care of me, I cannot afford to refuse."
        },
        {
          "jp": "あんなに真面目な彼が、試験でカンニングをするわけがない。",
          "romaji": "Anna ni majime na kare ga, shiken de kanningu o suru wake ga nai.",
          "en": "There is no way someone as earnest as him would cheat on an exam."
        }
      ]
    },
    {
      "title": "3. Connection Rules & ～わけがない vs ～はずがない",
      "content": "Watch the connection differences carefully on JLPT N3:\n• な-Adj / Noun + わけ: Never use だ directly before わけ! Use な-Adj + な (静かなわけではない), or Noun + な / という / である (学生というわけではない, 嘘であるわけがない).\n• V-ない + わけにはいかない: \"Cannot afford NOT to do\" (= must do): 頼まれたからには、手伝わないわけにはいかない.\n• ～わけがない vs ～はずがない: Both mean \"impossible / no way\". わけがない stresses logical/factual impossibility; はずがない stresses strong speaker expectation/conviction based on evidence (Noun takes の: 彼が犯人のはずがない).",
      "table": {
        "headers": ["Pattern", "Verbs & い-Adj", "な-Adj", "Noun"],
        "rows": [
          ["～わけだ / わけではない", "普通形 + わけ", "静かな + わけ", "学生という / な + わけ"],
          ["～わけにはいかない", "V-辞書形 / V-ない形", "(Not used directly)", "(Not used directly)"],
          ["～わけがない", "普通形 + わけがない", "静かな + わけがない", "嘘である / の + わけがない"],
          ["～はずがない", "普通形 + はずがない", "静かな + はずがない", "学生の + はずがない"]
        ]
      },
      "examples": [
        { "jp": "招待されたのだから、出席しないわけにはいかない。", "romaji": "Shoutai sareta no da kara, shusseki shinai wake ni wa ikanai.", "en": "Since I was invited, I cannot afford not to attend." },
        { "jp": "昨日来たばかりの彼が、そんな難しい漢字を読めるはずがない。", "romaji": "Kinou kita bakari no kare ga, sonna muzukashii kanji o yomeru hazu ga nai.", "en": "There's no way someone who just arrived yesterday can read such difficult kanji." }
      ]
    }
  ],
  "quiz": [
    {
      "type": "multiple-choice",
      "prompt": "Choose the moral restriction form:",
      "question": "車を運転して帰るから、お酒を飲む＿＿＿＿＿。",
      "options": [
        "わけにはいかない",
        "わけがない",
        "わけではない",
        "わけだ"
      ],
      "correctAnswer": 0,
      "explanation": "飲むわけにはいかない expresses the moral and legal prohibition against drinking before driving.",
      "romaji": "Kuruma o unten shite kaeru kara, osake o nomu _____.",
      "romajiOptions": [
        "wake ni wa ikanai",
        "wake ga nai",
        "wake dewa nai",
        "wake da"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the pattern meaning logical impossibility:",
      "question": "1か月で漢字を全部＿＿＿＿＿わけがない。",
      "options": [
        "覚えられる",
        "覚える",
        "覚えた",
        "覚えない"
      ],
      "correctAnswer": 0,
      "explanation": "覚えられるわけがない means \"there is no way one can memorize all of them in one month\".",
      "romaji": "Ikkagetsu de kanji o zenbu _____ wake ga nai.",
      "romajiOptions": [
        "oboerareru",
        "oboeru",
        "oboeta",
        "oboenai"
      ]
    },
    { "type": "multiple-choice", "prompt": "Choose the correct connection for ～わけではない with a な-adjective:", "question": "日本の生活が（　　　）が、まだ慣れないことも多い。", "options": ["嫌いなわけではない", "嫌いだわけではない", "嫌いにわけではない", "嫌いわけではない"], "correctAnswer": 0, "explanation": "な-adjectives require な before わけ (never 嫌いだわけではない).", "romaji": "Nihon no seikatsu ga _____ ga, mada narenai koto mo ooi.", "romajiOptions": ["kirai na wake dewa nai", "kirai da wake dewa nai", "kirai ni wake dewa nai", "kirai wake dewa nai"] },
    { "type": "multiple-choice", "prompt": "Choose the expression meaning 'cannot afford NOT to attend':", "question": "部長の結婚式だから、出席（　　　）。", "options": ["しないわけにはいかない", "するわけにはいかない", "しないわけがない", "するわけではない"], "correctAnswer": 0, "explanation": "V-ない + わけにはいかない means 'cannot afford not to do (so I must attend)'.", "romaji": "Buchou no kekkonshiki dakara, shusseki _____.", "romajiOptions": ["shinai wake ni wa ikanai", "suru wake ni wa ikanai", "shinai wake ga nai", "suru wake dewa nai"] },
    { "type": "multiple-choice", "prompt": "Choose the correct noun connection for ～はずがない:", "question": "あんなに優しい山田さんが、犯人（　　　）。", "options": ["のはずがない", "だはずがない", "なはずがない", "ではずがない"], "correctAnswer": 0, "explanation": "Nouns connect to はずがない using の (犯人のはずがない).", "romaji": "Anna ni yasashii Yamada-san ga, hannin _____.", "romajiOptions": ["no hazu ga nai", "da hazu ga nai", "na hazu ga nai", "de hazu ga nai"] }
  ]
};

export const lessonMeta = {
  "id": "n3-grammar-wake-family",
  "jlptLevel": "N3",
  "grammarPoints": [
    "The わけ & はず Family"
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
