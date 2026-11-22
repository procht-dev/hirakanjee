// JLPT N4 Lesson Module
export const lesson = {
  "id": "n4-modifying-noun",
  "number": 9,
  "title": "JLPT N4: Modifying the Noun (Noun-Modifying / Relative Clauses)",
  "shortTitle": "名詞修飾 (Modifying Nouns)",
  "category": "Relative Clauses",
  "subtitle": "Practice how verbs and adjectives modify nouns — one of the most common and important grammar patterns in Japanese.",
  "formula": "[Verb Plain Form] + Noun | [I-adj] + Noun | [Na-adj + な] + Noun",
  "description": "In Japanese, relative clauses directly precede the noun they describe without any relative pronouns (no \"who\", \"which\", or \"that\"). Verbs modifying a noun must always be in plain form. Crucially, do NOT insert の between a plain verb and a noun (Common error: 買ったのチョコレート ✕ → 買ったチョコレート ◯). Within the modifying clause, the subject marker が is used instead of は.",
  "sections": [
    {
      "title": "1. Structure of Relative Clauses & Adjective Modification",
      "content": "• Verb Past: ハワイで買ったチョコレート (chocolate that I bought in Hawaii)\n• Verb Present/Continuous: 私が住んでいるところ (the place where I live)\n• Verb Negative: 肉を食べない人 (a person who does not eat meat)\n• I-adj (Present / Past / Negative): 新しい車 / おいしかったケーキ / 高くない店\n• Na-adj (Present / Past / Negative): 親切な人 / 親切だった先生 / 親切じゃない人\n\nCommon Mistake Alert:\n✕ これはハワイで買ったのチョコレートです。\n○ これはハワイで買ったチョコレートです。 (No の after verbs!)",
      "table": {
        "headers": ["Modifier Type", "Rule Before Noun", "Example", "Meaning"],
        "rows": [
          ["Verb (Plain)", "V-plain + Noun (NO の)", "ハワイで 買った チョコレート", "chocolate I bought in Hawaii"],
          ["Verb (Continuous)", "V-ている + Noun", "私が 住んでいる ところ", "the place where I live"],
          ["I-adj (Past/Neg)", "I-adj plain + Noun", "おいしかった ケーキ", "the cake that was delicious"],
          ["Na-adj (Pres/Neg)", "Na-adj + な / じゃない + Noun", "親切な 人 / 親切じゃない 人", "a kind person / an unkind person"]
        ]
      },
      "examples": [
        {
          "jp": "これは 私が ハワイで 買った チョコレートです。",
          "romaji": "Kore wa watashi ga Hawai de katta chokoreeto desu.",
          "en": "This is the chocolate that I bought in Hawaii."
        },
        {
          "jp": "私が 住んでいる ところは とても 便利です。",
          "romaji": "Watashi ga sunde iru tokoro wa totemo benri desu.",
          "en": "The place where I live is very convenient."
        },
        {
          "jp": "これは 友達に もらった プレゼントです。",
          "romaji": "Kore wa tomodachi ni moratta purezento desu.",
          "en": "This is the present that I received from a friend."
        },
        {
          "jp": "あそこで 本を 読んでいる 人は 田中さんです。",
          "romaji": "Asoko de hon o yonde iru hito wa Tanaka-san desu.",
          "en": "The person reading a book over there is Mr. Tanaka."
        }
      ]
    }
  ],
  "quiz": [
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct form: \"The place where I live is very convenient.\"",
      "question": "私が＿＿＿ところはとても便利です。",
      "options": [
        "住んでいる",
        "住んでいるの",
        "住んでいますの",
        "住むの"
      ],
      "correctAnswer": 0,
      "explanation": "Directly modify the noun with plain verb form without の: 住んでいるところ.",
      "romaji": "Watashi ga ___ tokoro wa totemo benri desu.",
      "romajiOptions": [
        "sunde iru",
        "sunde iru no",
        "sunde imasu no",
        "sumu no"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct form: \"This is a present I received from a friend.\"",
      "question": "これは友達に＿＿＿プレゼントです。",
      "options": [
        "もらったの",
        "もらいましたの",
        "もらうの",
        "もらった"
      ],
      "correctAnswer": 3,
      "explanation": "Past completed action modifying noun uses plain past もらった: もらったプレゼント.",
      "romaji": "Kore wa tomodachi ni ___ purezento desu.",
      "romajiOptions": [
        "moratta no",
        "moraimashita no",
        "morau no",
        "moratta"
      ]
    },
    {
      "type": "error-hunt",
      "prompt": "Which sentence contains a grammatical error when modifying a noun?",
      "options": [
        "昨日買った本を読みます",
        "昨日買ったの本を読みます",
        "あそこで話している人は先生です",
        "親切じゃない人が嫌いです"
      ],
      "correctAnswer": 1,
      "explanation": "「昨日買ったの本」 is incorrect. Verbs in plain form attach directly to nouns without inserting の (say 昨日買った本).",
      "romajiOptions": [
        "Kinou katta hon o yomimasu",
        "Kinou katta no hon o yomimasu",
        "Asoko de hanashite iru hito wa sensei desu",
        "Shinsetsu ja nai hito ga kirai desu"
      ]
    },
    {
      "type": "fill-blank",
      "prompt": "Complete the past i-adjective noun modification (\"the cake that was delicious\"):",
      "sentence": "昨日 食べた ケーキは とても ＿＿＿です。",
      "blankWord": "おいしかった",
      "options": [
        "おいしかった",
        "おいしかったな",
        "おいしいの",
        "おいしく"
      ],
      "correctAnswer": 0,
      "explanation": "Adjectives conjugate naturally (おいしかったケーキ or ～はおいしかったです) without の or な.",
      "romaji": "Kinou tabeta keeki wa totemo ___ desu."
    },
    {
      "type": "word-bank",
      "prompt": "Build the sentence: \"The person reading a book over there is Tanaka-san.\"",
      "chips": [
        "あそこで",
        "本を",
        "読んでいる",
        "人は",
        "田中さんです"
      ],
      "correctOrder": [
        "あそこで",
        "本を",
        "読んでいる",
        "人は",
        "田中さんです"
      ],
      "explanation": "Relative clause [あそこで本を読んでいる] modifies [人]."
    }
  ]
};

export const lessonMeta = {
  "id": "n4-modifying-noun",
  "jlptLevel": "N4",
  "grammarPoints": [
    "名詞修飾 (Modifying Nouns)"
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
