// JLPT N3 Lesson Module
export const lesson = {
  "id": "n3-kanji-150-speed-challenge-youtube",
  "number": 21,
  "title": "JLPT N3 Kanji Quiz 150: Rapid-Fire Flashcard Drills (YouTube Practice)",
  "shortTitle": "Kanji 150 Speed Challenge (YouTube)",
  "category": "Kanji & Video",
  "subtitle": "Comprehensive 150-kanji rapid review marathon featuring video flashcard shadowing and native audio.",
  "formula": "150 Character Marathon • Audio Shadowing • Flashcard Drills",
  "description": "A comprehensive multimedia drill featuring the celebrated 150 Kanji Quiz video, reinforcing recognition, pronunciation, and stroke comprehension.",
  "video": {
    "youtubeId": "Hl4MfekQa9w",
    "title": "JLPT N3 Kanji Quiz 150",
    "url": "https://youtu.be/Hl4MfekQa9w",
    "thumbnail": "https://img.youtube.com/vi/Hl4MfekQa9w/hqdefault.jpg",
    "drillType": "150 Kanji Marathon",
    "duration": "Extended Flashcard Drill"
  },
  "sections": [
    {
      "title": "1. YouTube Marathon: 150 Kanji Quiz",
      "content": "Review 150 high-frequency N3 kanji characters in rapid succession. Listen to the native audio, shadow the pronunciation aloud, and verify stroke structure.",
      "table": null,
      "examples": [
        {
          "jp": "妹は来年イギリスへ留学することになっている。",
          "romaji": "Imouto wa rainen igirisu e ryuugaku suru koto ni natte iru.",
          "en": "It has been decided that my younger sister will study abroad in England next year."
        },
        {
          "jp": "この作品について、率直な意見をお願いします。",
          "romaji": "Kono sakuhin ni tsuite, sotchoku na iken o onegaishimasu.",
          "en": "Please give me your frank opinion regarding this work."
        },
        {
          "jp": "彼は逆境に負けず、最後まで努力を続けた。",
          "romaji": "Kare wa gyakkyou ni makezu, saigo made doryoku o tsuzuketa.",
          "en": "Undefeated by adversity, he continued his efforts until the very end."
        }
      ]
    },
    {
      "title": "2. Core N3 Kanji Orthography & Homophone Matrix",
      "content": "In N3 Kanji exams, questions frequently test homophones (words with identical readings but distinct kanji). Study these key pairs:",
      "table": {
        "headers": [
          "Target Word",
          "Reading",
          "Correct Kanji",
          "Common Trap / Distractor"
        ],
        "rows": [
          [
            "Strong / Thick (flavor/color)",
            "こい",
            "濃い (氵water radical)",
            "厚い (thick object) / 強い"
          ],
          [
            "Frank / Candid",
            "そっちょく",
            "率直な",
            "素直な (sunao - obedient)"
          ],
          [
            "Warm (weather/air)",
            "あたたかい",
            "暖かい (日 sun radical)",
            "温かい (warm liquid/heart)"
          ],
          [
            "To cure / heal (illness)",
            "なおる",
            "治る (氵water radical)",
            "直る (repair machine/habit)"
          ],
          [
            "Quantity / Amount",
            "りょう",
            "量",
            "料 (fee / material)"
          ],
          [
            "Effort / Endeavor",
            "どりょく",
            "努力",
            "協力 (cooperation)"
          ]
        ]
      },
      "examples": [
        {
          "jp": "このコーヒーは、アメリカンにしては濃い。",
          "romaji": "Kono koohii wa, amerikan ni shite wa koi.",
          "en": "For American coffee, this coffee is strong."
        },
        {
          "jp": "春になって、だんだん暖かくなってきた。",
          "romaji": "Haru ni natte, dandan atatakaku natte kita.",
          "en": "Spring has come, and it has gradually gotten warmer."
        }
      ]
    }
  ],
  "quiz": [
    {
      "type": "multiple-choice",
      "prompt": "【 】の言葉を漢字で書くとき、最もよいものをひとつ選んでください。",
      "question": "このコーヒーは、アメリカンにしては【こい】。",
      "options": [
        "農い",
        "濃い",
        "厚い",
        "強い"
      ],
      "correctAnswer": 1,
      "explanation": "濃い (koi) means strong/rich in flavor or color. 濃 uses the 氵 (water radical), unlike 農 (agriculture)."
    },
    {
      "type": "multiple-choice",
      "prompt": "【 】の言葉を漢字で書くとき、最もよいものをひとつ選んでください。",
      "question": "この作品について、【そっちょくな】意見をお願(ねが)いします。",
      "options": [
        "卒直な",
        "素直な",
        "実直な",
        "率直な"
      ],
      "correctAnswer": 3,
      "explanation": "率直な (sotchoku na) means frank/candid. Contrast with 素直な (sunao na, gentle/obedient)."
    },
    {
      "type": "multiple-choice",
      "prompt": "【 】の言葉を漢字で書くとき、最もよいものをひとつ選んでください。",
      "question": "この仕事は、年齢(ねんれい)・【せいべつ】に関係なくできる。",
      "options": [
        "姓別",
        "性別",
        "生別",
        "牲別"
      ],
      "correctAnswer": 1,
      "explanation": "性別 (seibetsu) means gender/sex (性 nature/sex + 別 distinction), not 姓 (surname)."
    },
    {
      "type": "multiple-choice",
      "prompt": "【 】の言葉を漢字で書くとき、最もよいものをひとつ選んでください。",
      "question": "この【しせつ】は、ゆっくり休養できるように作られた。",
      "options": [
        "私説",
        "市設",
        "施設",
        "志説"
      ],
      "correctAnswer": 2,
      "explanation": "施設 (shisetsu) means facility/institution. 設 uses 言 (speech) + 殳."
    },
    {
      "type": "multiple-choice",
      "prompt": "【 】の言葉を漢字で書くとき、最もよいものをひとつ選んでください。",
      "question": "この商店街には６０【けん】もの店があります。",
      "options": [
        "軒",
        "件",
        "県",
        "研"
      ],
      "correctAnswer": 0,
      "explanation": "軒 (-ken) is the counter for houses and shops. 軒 uses the 車 (vehicle/eaves) radical."
    },
    {
      "type": "multiple-choice",
      "prompt": "【 】の言葉を漢字で書くとき、最もよいものをひとつ選んでください。",
      "question": "このテレビは東南アジアで【くみたてられて】いる。",
      "options": [
        "組み立てられて",
        "但み立てられて",
        "粗み立てられて",
        "俎み立てられて"
      ],
      "correctAnswer": 0,
      "explanation": "組み立てられて (kumitaterarete) comes from 組み立てる (to assemble). 組 uses 糸 (thread radical) + 且."
    },
    {
      "type": "multiple-choice",
      "prompt": "【 】の言葉を漢字で書くとき、最もよいものをひとつ選んでください。",
      "question": "この【にもつ】を航空便で送りたいんですが。",
      "options": [
        "何持",
        "荷持",
        "苛物",
        "荷物"
      ],
      "correctAnswer": 3,
      "explanation": "荷物 (nimotsu) means luggage/baggage (荷 load with 艹 grass radical + 物 thing)."
    },
    {
      "type": "multiple-choice",
      "prompt": "【 】の言葉を漢字で書くとき、最もよいものをひとつ選んでください。",
      "question": "このバッグは丈夫(じょうぶ)で、その上【かるい】。",
      "options": [
        "動い",
        "重い",
        "転い",
        "軽い"
      ],
      "correctAnswer": 3,
      "explanation": "軽い (karui) means light in weight. 軽 uses the 車 (vehicle) radical."
    },
    {
      "type": "multiple-choice",
      "prompt": "【 】の言葉を漢字で書くとき、最もよいものをひとつ選んでください。",
      "question": "これは欧州【むけ】の製品です。日本では使えません。",
      "options": [
        "而け",
        "面け",
        "向け",
        "同け"
      ],
      "correctAnswer": 2,
      "explanation": "向け (-muke) means aimed at / intended for (欧州向け = aimed at Europe)."
    },
    {
      "type": "multiple-choice",
      "prompt": "【 】の言葉を漢字で書くとき、最もよいものをひとつ選んでください。",
      "question": "今晩【とまっても】いいでしょうか。",
      "options": [
        "吐まっても",
        "泊まっても",
        "止まっても",
        "拍まっても"
      ],
      "correctAnswer": 1,
      "explanation": "泊まっても (tomattemo) means 'even if I stay overnight'. 泊 uses 氵 (water) + 白, distinct from 止まる (to stop)."
    }
  ]
};

export const lessonMeta = {
  "id": "n3-kanji-150-speed-challenge-youtube",
  "jlptLevel": "N3",
  "grammarPoints": [
    "Kanji 150 Speed Challenge (YouTube)"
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
