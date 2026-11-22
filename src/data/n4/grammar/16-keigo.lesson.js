// JLPT N4 Lesson Module
export const lesson = {
  "id": "keigo-polite",
  "number": 16,
  "title": "JLPT N4: 敬語（けいご） (Honorific & Humble Speech)",
  "shortTitle": "敬語（けいご） Keigo",
  "category": "Honorific Speech",
  "subtitle": "Learn the basics of keigo (honorific and humble speech) for polite communication.",
  "formula": "Sonkeigo (Respectful) vs Kenjougo (Humble)",
  "description": "Understand the three pillars of Japanese Keigo: Teineigo (polite です/ます), Sonkeigo (elevating the listener/superior), and Kenjougo (lowering oneself/in-group to show modesty).",
  "sections": [
    {
      "title": "1. Essential Special Keigo Verbs",
      "content": "• いく / くる / いる → Respectful: いらっしゃる / Humble: まいる (go/come), おる (be).\n• たべる / のむ → Respectful: めしあがる / Humble: いただく.\n• いう → Respectful: おっしゃる / Humble: もうす / もうしあげる.\n• みる → Respectful: ごらんになる / Humble: はいけんする.\n• する → Respectful: なさる / Humble: いたす.\n• くれる → Respectful: くださる / もらう → Humble: いただく.\n• Important Conjugation Note: いらっしゃる, おっしゃる, なさる, and くださる drop る before ます: いらっしゃいます, おっしゃいます, なさいます, くださいます (NOT いらっしゃります).",
      "table": {
        "headers": ["Plain Verb", "Sonkeigo (Respectful)", "Kenjougo (Humble)", "Meaning"],
        "rows": [
          ["いく / くる", "いらっしゃる", "まいる (参る)", "go / come"],
          ["いる", "いらっしゃる", "おる", "be / exist"],
          ["たべる / のむ", "めしあがる (召し上がる)", "いただく (頂く)", "eat / drink"],
          ["いう", "おっしゃる", "もうす / もうしあげる", "say"],
          ["みる", "ごらんになる (ご覧になる)", "はいけんする (拝見する)", "look / see"],
          ["する", "なさる", "いたす (致す)", "do"],
          ["くれる / もらう", "くださる (下さる)", "いただく (頂く)", "give (to me) / receive"]
        ]
      },
      "examples": [
        {
          "jp": "せんせいは もう おかえりになりました。",
          "romaji": "Sensei wa mou okaeri ni narimashita.",
          "en": "The teacher has already returned home (Sonkeigo)."
        },
        {
          "jp": "わたしが ごあんないいたします。",
          "romaji": "Watashi ga go-annai itashimasu.",
          "en": "I will guide you (Kenjougo)."
        }
      ]
    },
    {
      "title": "2. Regular Honorific & Humble Formulas",
      "content": "When a verb has no special irregular Keigo form, use these regular patterns:\n• Sonkeigo (Respectful): お + [V-masu stem] + になります (e.g., お読みになります = reads; お帰りになります = returns home).\n• Kenjougo (Humble): お + [V-masu stem] + します / いたします (or ご + [Noun-する] + します / いたします, e.g., お持ちします = I will carry it; ご案内いたします = I will guide you).",
      "examples": [
        {
          "jp": "社長は もう 資料を お読みになりましたか。",
          "romaji": "Shachou wa mou shiryou o oyomi ni narimashita ka.",
          "en": "Has the president already read the documents? (Regular Sonkeigo)"
        },
        {
          "jp": "お荷物を お持ちしましょうか。",
          "romaji": "Onimotsu o omochi shimashou ka.",
          "en": "Shall I carry your luggage? (Regular Kenjougo)"
        }
      ]
    }
  ],
  "quiz": [
    {
      "type": "multiple-choice",
      "prompt": "Which verb is the respectful (Sonkeigo) form of たべる?",
      "question": "しゃちょうが ひるごはんを ＿＿＿。",
      "options": [
        "いただきます",
        "めしあがります",
        "たべさせます",
        "まいります"
      ],
      "correctAnswer": 1,
      "explanation": "めしあがる is the respectful form for eating used for superiors.",
      "romaji": "Shachou ga hirugohan o ___.",
      "romajiOptions": [
        "itadakimasu",
        "meshiagarimasu",
        "tabesasemasu",
        "mairimasu"
      ]
    },
    {
      "type": "fill-blank",
      "prompt": "Fill in the blank with the respectful (Sonkeigo) form of 言いました:",
      "sentence": "先生は何を___か？",
      "blankWord": "おっしゃいました",
      "options": [
        "おっしゃいました",
        "申しました",
        "言われました",
        "話されました"
      ],
      "correctAnswer": 0,
      "explanation": "おっしゃいました is the special Sonkeigo form of 言いました (used for a superior's words).",
      "romaji": "Sensei wa nani o ___ ka?"
    },
    {
      "type": "multiple-choice",
      "prompt": "Which is the humble (Kenjougo) form of 食べる / 飲む?",
      "question": "Which is the humble (Kenjougo) form of 食べる / 飲む?",
      "options": [
        "めしあがります",
        "いただきます",
        "おっしゃいます",
        "くださいます"
      ],
      "correctAnswer": 1,
      "explanation": "いただきます is humble (Kenjougo) for eating/drinking, whereas めしあがります is honorific (Sonkeigo).",
      "romajiOptions": [
        "Meshiagarimasu",
        "Itadakimasu",
        "Osshaimasu",
        "Kudasaimasu"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Which is the special honorific (Sonkeigo) form of する?",
      "question": "Which is the special honorific (Sonkeigo) form of する?",
      "options": [
        "いたします",
        "なさいます",
        "申します",
        "参ります"
      ],
      "correctAnswer": 1,
      "explanation": "なさる (なさいます) is the Sonkeigo form of する. いたします is the humble (Kenjougo) form.",
      "romajiOptions": [
        "Itashimasu",
        "Nasaimasu",
        "Moushimasu",
        "Mairimasu"
      ]
    },
    {
      "type": "fill-blank",
      "prompt": "Fill in the blank with the respectful (Sonkeigo) verb meaning 'is here':",
      "sentence": "先生は 会議室に ＿＿＿。",
      "blankWord": "いらっしゃいます",
      "options": [
        "いらっしゃいます",
        "まいります",
        "おります",
        "いたします"
      ],
      "correctAnswer": 0,
      "explanation": "いらっしゃいます is the Sonkeigo (respectful) form of いる, くる, and いく used for teachers and superiors.",
      "romaji": "Sensei wa kaigishitsu ni ___."
    },
    {
      "type": "error-hunt",
      "prompt": "Which sentence misuses Keigo by using Sonkeigo on oneself?",
      "options": [
        "先生はいらっしゃいます",
        "私はいらっしゃいます",
        "社長がおっしゃいました",
        "お客様がいらっしゃいました"
      ],
      "correctAnswer": 1,
      "explanation": "「私はいらっしゃいます」 is incorrect. A speaker cannot apply honorific respectful verbs (Sonkeigo) to themselves; humble verbs (Kenjougo: 私はおります) must be used.",
      "romajiOptions": [
        "Sensei wa irasshaimasu",
        "Watashi wa irasshaimasu",
        "Shachou ga osshaimashita",
        "Okyaku-sama ga irasshaimashita"
      ]
    }
  ]
};

export const lessonMeta = {
  "id": "keigo-polite",
  "jlptLevel": "N4",
  "grammarPoints": [
    "敬語（けいご） Keigo"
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
