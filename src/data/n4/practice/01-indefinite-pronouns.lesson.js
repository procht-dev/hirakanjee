// JLPT N4 Lesson Module
export const lesson = {
  "id": "n4-indefinite-pronouns",
  "number": 1,
  "title": "JLPT N4: 何か／どこか／だれか／いつか (Indefinite Pronouns)",
  "shortTitle": "何か／どこか／だれか／いつか",
  "category": "Indefinite Pronouns",
  "subtitle": "Practice the JLPT N4 grammar set for indefinite pronouns: something, somewhere, someone, sometime — includes example sentences and quiz items.",
  "formula": "Question Word + か (+ Particle)",
  "description": "Combining question words with the particle か creates indefinite pronouns: 何か (nanika - something/anything), どこか (dokoka - somewhere/anywhere), だれか (dareka - someone/anyone), and いつか (itsuka - sometime/someday). In questions and affirmative statements, particles like を and が are often omitted after 何か, while directional particles like に/へ can optionally follow どこか.",
  "sections": [
    {
      "title": "1. The 4 Essential Indefinite Pronouns",
      "content": "• 何か (なにか / nanika): something, anything\n• どこか (どこか / dokoka): somewhere, anywhere\n• だれか (だれか / dareka): someone, anyone\n• いつか (いつか / itsuka): sometime, someday\n\nParticles Note:\n- 何か(を) 飲みますか。 (Particle を is frequently dropped)\n- どこか(へ/に) 行きましたか。 (Particles に/へ are optional)\n- だれか(が) 手伝ってください。 (Someone please help)",
      "table": {
        "headers": ["Pronoun", "Reading", "Meaning", "Example"],
        "rows": [
          ["何か", "なにか (nanika)", "something / anything", "何か 飲みますか"],
          ["どこか", "どこか (dokoka)", "somewhere / anywhere", "週末 どこかに 行きましたか"],
          ["だれか", "だれか (dareka)", "someone / anyone", "だれか 手伝って ください"],
          ["いつか", "いつか (itsuka)", "sometime / someday", "いつか 日本へ 行きたいです"]
        ]
      },
      "examples": [
        {
          "jp": "何か 飲みますか。",
          "romaji": "Nanika nomimasu ka.",
          "en": "Would you like something to drink?"
        },
        {
          "jp": "週末は どこかに 行きましたか。",
          "romaji": "Shuumatsu wa dokoka ni ikimashita ka.",
          "en": "Did you go somewhere over the weekend?"
        },
        {
          "jp": "だれか 手伝って ください。",
          "romaji": "Dareka tetsudatte kudasai.",
          "en": "Someone please help me."
        },
        {
          "jp": "いつか 富士山に 登りたいです。",
          "romaji": "Itsuka Fujisan ni noboritai desu.",
          "en": "I want to climb Mount Fuji someday."
        }
      ]
    },
    {
      "title": "2. Indefinite vs. Negative (〜も)",
      "content": "Compare with the negative counterpart formed with も:\n• 何か (something) vs 何も〜ない (nothing)\n• どこか (somewhere) vs どこにも〜ない / どこへも〜ない (nowhere — motion verbs like 行く / 来る require に or へ before も!)\n• だれか (someone) vs だれも〜ない (no one)\n• いつか (sometime) vs 一度も〜ない (never / not even once) [Note: いつも means 'always', used with affirmative verbs!]",
      "examples": [
        {
          "jp": "かばんの 中に 何が ありますか。 ― 何も ありません。",
          "romaji": "Kaban no naka ni nani ga arimasu ka. - Nani mo arimasen.",
          "en": "What is inside the bag? - There is nothing."
        },
        {
          "jp": "昨日は どこにも 行きませんでした。",
          "romaji": "Kinou wa doko ni mo ikimasen deshita.",
          "en": "Yesterday I did not go anywhere."
        }
      ]
    }
  ],
  "quiz": [
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct word: \"Are you going somewhere tomorrow?\"",
      "question": "明日は＿＿＿に行きますか。",
      "options": [
        "いつか",
        "だれか",
        "どこか",
        "なにか"
      ],
      "correctAnswer": 2,
      "explanation": "どこか means \"somewhere\". With に行きますか, it asks if you are going somewhere.",
      "romaji": "Ashita wa ___ ni ikimasu ka.",
      "romajiOptions": [
        "itsuka",
        "dareka",
        "dokoka",
        "nanika"
      ]
    },
    {
      "type": "multiple-choice",
      "prompt": "Choose the correct word: \"I would like to go to Japan someday.\"",
      "question": "私は＿＿＿日本に行きたいと思っています。",
      "options": [
        "どこか",
        "いつか",
        "なにか",
        "だれか"
      ],
      "correctAnswer": 1,
      "explanation": "いつか means \"sometime\" or \"someday\".",
      "romaji": "Watashi wa ___ Nihon ni ikitai to omotte imasu.",
      "romajiOptions": [
        "dokoka",
        "itsuka",
        "nanika",
        "dareka"
      ]
    },
    {
      "type": "word-bank",
      "prompt": "Build the sentence: \"Someone please help me with my homework.\"",
      "chips": [
        "だれか",
        "しゅくだいを",
        "てつだって",
        "ください"
      ],
      "correctOrder": [
        "だれか",
        "しゅくだいを",
        "てつだって",
        "ください"
      ],
      "explanation": "だれか (someone) + 宿題を (homework) + 手伝って (help) + ください (please)."
    },
    {
      "type": "fill-blank",
      "prompt": "Complete the negative pronoun sentence (\"There is nothing inside the bag\"): ",
      "sentence": "かばんの 中に ＿＿＿ ありません。",
      "blankWord": "何も",
      "options": [
        "何も",
        "何か",
        "だれも",
        "どこか"
      ],
      "correctAnswer": 0,
      "explanation": "Question word + も + negative verb expresses total negation: 何もありません (there is nothing).",
      "romaji": "Kaban no naka ni ___ arimasen."
    },
    {
      "type": "multiple-choice",
      "prompt": "Complete the motion sentence: \"Yesterday I did not go anywhere.\"",
      "question": "昨日は ＿＿＿ 行きませんでした。",
      "options": [
        "どこにも",
        "どこかも",
        "どこでも",
        "いつも"
      ],
      "correctAnswer": 0,
      "explanation": "With motion verbs like 行く / 来る, 'nowhere' requires に or へ before も: どこにも行きませんでした / どこへも行きませんでした.",
      "romaji": "Kinou wa ___ ikimasen deshita.",
      "romajiOptions": [
        "doko ni mo",
        "dokoka mo",
        "doko demo",
        "itsumo"
      ]
    }
  ]
};

export const lessonMeta = {
  "id": "n4-indefinite-pronouns",
  "jlptLevel": "N4",
  "grammarPoints": [
    "何か／どこか／だれか／いつか"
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
