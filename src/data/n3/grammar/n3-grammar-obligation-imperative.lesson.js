// JLPT N3 Lesson Module
export const lesson = {
  "id": "n3-grammar-obligation-imperative",
  "number": 10,
  "title": "JLPT N3 Grammar: Obligation, Directives & Frequency (～べき, 命令形, 禁止形, めったに～ない)",
  "shortTitle": "Obligation & Directives (~べき, 命令形)",
  "category": "Directives & Obligation",
  "subtitle": "Express ethical obligations (~べき), direct emergency commands (命令形), prohibitions (禁止形), and rare frequencies (めったに～ない).",
  "formula": "V-辞書形 + べき(だ) • するべき / すべき • 命令形 (V-e / V-ro) • V-辞書形 + な • めったに + V-ない",
  "description": "Learn the ethical duty expressed by ～べき, recognize workplace and signage imperative and prohibitive forms (行け, 止まれ, 入るな), and convey rarity with めったに～ない.",
  "sections": [
    {
      "title": "1. ～べき / ～べきではない (Should / Ought to do)",
      "content": "Expresses what is objectively or socially right based on common sense, ethical duty, or morality:\n\n• Form: V-辞書形 + べき (する becomes するべき or すべき).\n• Negative: V-辞書形 + べきではない (Ought not to do).\n• Past: ～べきだった (Should have done - with regret).",
      "table": null,
      "examples": [
        {
          "jp": "借りたお金は、約束の期日までに返すべきです。",
          "romaji": "Karita okane wa, yakusoku no kijitsu made ni kaesu beki desu.",
          "en": "Borrowed money ought to be returned by the promised date."
        },
        {
          "jp": "他人のプライベートな問題に、必要以上に干渉するべきではない。",
          "romaji": "Tanin no puraibeeto na mondai ni, hitsuyou ijou ni kanshou suru beki dewa nai.",
          "en": "You should not interfere more than necessary in other people's private matters."
        }
      ]
    },
    {
      "title": "2. 命令形 (Imperative) & 禁止形 (Prohibitive) & めったに～ない",
      "content": "• 命令形 (Imperative): Used by superiors, in sports cheering, factory emergencies, or quoted speech: 早く走れ！(Run faster!), 頑張れ！(Hang in there!). Group 1 ends in -e (行け), Group 2 ends in -ro (起きろ), Group 3: しろ (written: せよ), 来い (こい).\n• 禁止形 (Prohibitive): Dictionary form + な: 触るな！(Don't touch!), 諦めるな！(Don't give up!).\n• めったに～ない: \"Rarely / Seldom\": Expresses that an event almost never takes place: 彼はめったに遅刻しない (He rarely arrives late).",
      "table": null,
      "examples": [
        {
          "jp": "非常口の前に荷物を置くなと、厳しく注意された。",
          "romaji": "Hijouguchi no mae ni nimotsu o oku na to, kibishiku chuui sareta.",
          "en": "We were strictly cautioned not to place baggage in front of the emergency exit."
        },
        {
          "jp": "この地方では、冬でもめったに雪が降りません。",
          "romaji": "Kono chihou dewa, fuyu demo metta ni yuki ga furimasen.",
          "en": "In this region, it rarely snows even during the winter."
        }
      ]
    }
  ],
  "quiz": [
    {
      "type": "multiple-choice",
      "prompt": "Choose the ethical obligation form:",
      "question": "学生はもっと自分の将来について真剣に考える＿＿＿＿＿。",
      "options": [
        "べきだ",
        "気味だ",
        "せいだ",
        "つもりだ"
      ],
      "correctAnswer": 0,
      "explanation": "考えるべきだ expresses that students ought to consider their future earnestly.",
      "romaji": "Gakusei wa motto jibun no shourai ni tsuite shinken ni kangaeru _____.",
      "romajiOptions": [
        "beki da",
        "gimi da",
        "sei da",
        "tsumori da"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the best adverb to complete the sentence:",
      "question": "祖父はとても健康で、＿＿＿＿＿病院に行きません。",
      "options": [
        "めったに",
        "かならず",
        "もっとも",
        "まさに"
      ],
      "correctAnswer": 0,
      "explanation": "めったに takes a negative verb (行きません) meaning \"rarely / seldom goes to the hospital\".",
      "romaji": "Sofu wa totemo kenkou de, _____ byouin ni ikimasen.",
      "romajiOptions": [
        "metta ni",
        "kanarazu",
        "mottomo",
        "masa ni"
      ]
    },
    { "type": "multiple-choice", "prompt": "Choose the negative obligation form:", "question": "人の悪口を軽々しく（　　　）。", "options": ["言うべきではない", "言わないべきだ", "言うわけだ", "言わなければならないべきだ"], "correctAnswer": 0, "explanation": "Negation of ～べきだ uses V-辞書形 + べきではない ('ought not to say').", "romaji": "Hito no waruguchi o karugarushiku _____.", "romajiOptions": ["iu beki dewa nai", "iwanai beki da", "iu wake da", "iwanakereba naranai beki da"] },
    { "type": "multiple-choice", "prompt": "Choose the correct imperative (命令形) of 走る:", "question": "コーチが選手に「もっと速く（　　　）！」と叫んだ。", "options": ["走れ", "走るな", "走ろ", "走りろ"], "correctAnswer": 0, "explanation": "Group 1 (五段) verbs form the imperative by shifting -u to -e: 走る → 走れ.", "romaji": "Koochi ga senshu ni 'Motto hayaku _____!' to sakenda.", "romajiOptions": ["hashire", "hashiru na", "hashiro", "hashiriro"] },
    { "type": "multiple-choice", "prompt": "Choose the correct prohibitive form (禁止形):", "question": "立入禁止の場所には絶対に（　　　）と書いてある。", "options": ["入るな", "入れ", "入らないな", "入ったな"], "correctAnswer": 0, "explanation": "Prohibitive 禁止形 is always V-辞書形 + な (入るな = 'Do not enter!').", "romaji": "Tachiiri kinshi no basho ni wa zettai ni _____ to kaite aru.", "romajiOptions": ["hairu na", "haire", "hairanai na", "haitta na"] }
  ]
};

export const lessonMeta = {
  "id": "n3-grammar-obligation-imperative",
  "jlptLevel": "N3",
  "grammarPoints": [
    "Obligation & Directives (~べき, 命令形)"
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
