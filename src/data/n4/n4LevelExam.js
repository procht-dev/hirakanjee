// JLPT N4 Comprehensive Level Exam (中級進級総合試験)
// Capstone certification exam covering all N4 grammar, conditionals, passive/causative,
// verbs, adjectives, kanji, and listening comprehension.
// Passing this exam (80%+) unlocks JLPT N3.

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const curatedN4ExamQuestions = [
  {
    id: 'n4-exam-01',
    categoryLabel: 'CONDITIONAL: TARA VS BA',
    type: 'multiple-choice',
    prompt: "Which conditional form is best when a past event triggers an unexpected discovery: 'When I opened the window, it was snowing'?",
    question: "Which conditional form is best when a past event triggers an unexpected discovery: 'When I opened the window, it was snowing'?",
    options: [
      "まど を あけたら、ゆき が ふっていました。",
      "まど を あければ、ゆき が ふっていました。",
      "まど を あけても、ゆき が ふっていました。",
      "まど を あけるなら、ゆき が ふっていました。"
    ],
    correctAnswer: 0,
    explanation: "～たら is used for one-time past sequential discoveries (when X happened, Y was discovered). ～ば and ～なら cannot express a past factual discovery, and ～ても means 'even if'."
  },
  {
    id: 'n4-exam-02',
    categoryLabel: 'PASSIVE VOICE (受身)',
    type: 'multiple-choice',
    prompt: "Choose the correct suffering passive sentence for: 'I had my foot stepped on by someone on the train.'",
    question: "Choose the correct suffering passive sentence for: 'I had my foot stepped on by someone on the train.'",
    options: [
      "でんしゃ の なか で だれか に あし を ふまれました。",
      "でんしゃ の なか で だれか が あし を ふみました。",
      "でんしゃ の なか で だれか に あし を ふませました。",
      "でんしゃ の なか で わたし が あし を ふまれました。"
    ],
    correctAnswer: 0,
    explanation: "Adversity passive: Victim (わたしは) + Agent に + Body Part を + Verb-passive (ふまれました)."
  },
  {
    id: 'n4-exam-03',
    categoryLabel: 'CAUSATIVE (使役)',
    type: 'multiple-choice',
    prompt: "How do you say 'The mother made/let the child eat vegetables'?",
    question: "How do you say 'The mother made/let the child eat vegetables'?",
    options: [
      "はは は こども に やさい を たべさせました。",
      "はは は こども に やさい を たべられました。",
      "はは は こども を やさい を たべさせました。",
      "はは は こども に やさい を たべさせられました。"
    ],
    correctAnswer: 0,
    explanation: "Causative with transitive verb: Instigator は + Performer に + Object を + Causative Verb (たべさせました)."
  },
  {
    id: 'n4-exam-04',
    categoryLabel: 'GIVING & RECEIVING (TE-FORM)',
    type: 'multiple-choice',
    prompt: "How do you say 'Mr. Yamada kindly taught me Japanese' (polite gratitude from speaker)?",
    question: "How do you say 'Mr. Yamada kindly taught me Japanese' (polite gratitude from speaker)?",
    options: [
      "やまださん が わたし に にほんご を おしえてくれました。",
      "やまださん が わたし に にほんご を おしえてあげました。",
      "わたし は やまださん に にほんご を おしえてくれました。",
      "やまださん は わたし に にほんご を おしえてもらいました。"
    ],
    correctAnswer: 0,
    explanation: "～てくれる expresses that someone did an action beneficial towards me (the speaker)."
  },
  {
    id: 'n4-exam-05',
    categoryLabel: 'HEARSAY VS APPEARANCE (SOU DESU)',
    type: 'multiple-choice',
    prompt: "Which sentence means 'It looks like it will rain' (immediate visual appearance based on dark clouds)?",
    question: "Which sentence means 'It looks like it will rain' (immediate visual appearance based on dark clouds)?",
    options: [
      "あめ が ふりそう です。",
      "あめ が ふるそう です。",
      "あめ が ふったそう です。",
      "あめ が ふらないそう です。"
    ],
    correctAnswer: 0,
    explanation: "Verb-stem + そう です indicates immediate visual conjecture ('looks like'): ふりそう です. (ふるそう です / ふったそう です / ふらないそう です express hearsay: 'I heard...')."
  },
  {
    id: 'n4-exam-06',
    categoryLabel: 'PURPOSE: TAME NI VS YOU NI',
    type: 'multiple-choice',
    prompt: "Choose the correct phrase for: 'I study every day in order to become a doctor (volitional goal)':",
    question: "Choose the correct phrase for: 'I study every day in order to become a doctor (volitional goal)':",
    options: [
      "いしゃ に なる ため に、まいにち べんきょうしています。",
      "いしゃ に なる よう に、まいにち べんきょうしています。",
      "いしゃ に なれば、まいにち べんきょうしています。",
      "いしゃ に なると、まいにち べんきょうしています。"
    ],
    correctAnswer: 0,
    explanation: "ため に is used with controllable actions and deliberate goals ('in order to become a doctor')."
  },
  {
    id: 'n4-exam-07',
    categoryLabel: 'POTENTIAL FORM',
    type: 'multiple-choice',
    prompt: "What is the potential form of the verb 'よみます' (to read)?",
    question: "What is the potential form of the verb 'よみます' (to read)?",
    options: [
      "よめます (yomemasu)",
      "よみられます (yomiraremasu)",
      "よまれます (yomaremasu)",
      "よませます (yomasemasu)"
    ],
    correctAnswer: 0,
    explanation: "Group 1 verbs change the 'u' sound to 'e' sound + masu: よみます -> よめます (can read)."
  },
  {
    id: 'n4-exam-08',
    categoryLabel: 'VOLITIONAL FORM',
    type: 'multiple-choice',
    prompt: "What is the plain volitional form ('Let's...') of the verb 'いく' (to go)?",
    question: "What is the plain volitional form ('Let's...') of the verb 'いく' (to go)?",
    options: [
      "いこう (ikou)",
      "いきましょう (ikimashou)",
      "いくだろう (ikudarou)",
      "いけば (ikeba)"
    ],
    correctAnswer: 0,
    explanation: "Group 1 plain volitional changes -u to -ou: いく -> いこう (let's go)."
  },
  {
    id: 'n4-exam-09',
    categoryLabel: 'TRANSITIVE VS INTRANSITIVE',
    type: 'multiple-choice',
    prompt: "Which pair correctly demonstrates 'The door opens (intransitive)' vs 'I open the door (transitive)'?",
    question: "Which pair correctly demonstrates 'The door opens (intransitive)' vs 'I open the door (transitive)'?",
    options: [
      "ドア が あきます。 / ドア を あけます。",
      "ドア を あきます。 / ドア が あけます。",
      "ドア が あけます。 / ドア を あきます。",
      "ドア に あきます。 / ドア で あけます。"
    ],
    correctAnswer: 0,
    explanation: "あく (あきます) is intransitive (takes が). あける (あけます) is transitive (takes を)."
  },
  {
    id: 'n4-exam-10',
    categoryLabel: 'COMPOUND VERBS',
    type: 'multiple-choice',
    prompt: "How do you say 'I started reading this novel' (deliberate beginning)?",
    question: "How do you say 'I started reading this novel' (deliberate beginning)?",
    options: [
      "この しょうせつ を よみはじめました。",
      "この しょうせつ を よみおわりました。",
      "この しょうせつ を よみつづけました。",
      "この しょうせつ を よみなおしました。"
    ],
    correctAnswer: 0,
    explanation: "Verb-stem + はじめます expresses beginning an intentional action: よみはじめました (よみなおしました means 're-read')."
  },
  {
    id: 'n4-exam-11',
    categoryLabel: 'N4 KANJI READING',
    type: 'multiple-choice',
    prompt: "What is the correct reading for the kanji in: 「会議 (かいぎ) を [準備] します」?",
    question: "What is the correct reading for the kanji in: 「会議 (かいぎ) を [準備] します」?",
    options: [
      "じゅんび (junbi)",
      "じゅんべ (junbe)",
      "ぜんび (zenbi)",
      "しゅんび (shunbi)"
    ],
    correctAnswer: 0,
    explanation: "「準備」is read「じゅんび」(preparation)."
  },
  {
    id: 'n4-exam-12',
    categoryLabel: 'N4 KANJI READING',
    type: 'multiple-choice',
    prompt: "What is the reading of「経験」in:「にほん で いい [経験] を しました」?",
    question: "What is the reading of「経験」in:「にほん で いい [経験] を しました」?",
    options: [
      "けいけん (keiken)",
      "けいかん (keikan)",
      "こうけん (kouken)",
      "けいきん (keikin)"
    ],
    correctAnswer: 0,
    explanation: "「経験」is read「けいけん」(experience)."
  },
  {
    id: 'n4-exam-13',
    categoryLabel: 'SENTENCE BUILDER',
    type: 'word-bank',
    prompt: "Construct the sentence: 'If it doesn't rain tomorrow, let's play tennis.'",
    chips: ["あした", "あめ", "が", "ふらなければ、", "テニス", "を", "しましょう", "ふれば"],
    correctOrder: ["あした", "あめ", "が", "ふらなければ、", "テニス", "を", "しましょう"],
    explanation: "あした (tomorrow) + あめ が ふらなければ (if it doesn't rain, ba-negative) + テニス を しましょう (let's play tennis)."
  },
  {
    id: 'n4-exam-14',
    categoryLabel: 'SENTENCE BUILDER',
    type: 'word-bank',
    prompt: "Construct the sentence: 'I study Japanese so that I can read manga.'",
    chips: ["マンガ", "が", "よめる", "よう", "に、", "にほんご", "を", "べんきょうしています"],
    correctOrder: ["マンガ", "が", "よめる", "よう", "に、", "にほんご", "を", "べんきょうしています"],
    explanation: "マンガ が よめる (can read manga - potential) + よう に (so that) + にほんご を べんきょうしています."
  },
  {
    id: 'n4-exam-15',
    categoryLabel: 'POLITE SPEECH (KEIGO BASICS)',
    type: 'multiple-choice',
    prompt: "Which verb is the humble (Kenjougo) form used by the speaker to say 'I will go'?",
    question: "Which verb is the humble (Kenjougo) form used by the speaker to say 'I will go'?",
    options: [
      "まいります (mairimasu)",
      "いらっしゃいます (irasshaimasu)",
      "おっしゃいます (osshaimasu)",
      "なさいます (nasaimasu)"
    ],
    correctAnswer: 0,
    explanation: "まいります (参ります) is the humble form of 行きます (to go) and 来ます (to come)."
  },
  {
    id: 'n4-exam-16',
    categoryLabel: 'CONTRAST: NONI VS NODE',
    type: 'multiple-choice',
    prompt: "Which sentence accurately expresses frustration: 'Even though I studied hard, I failed the test'?",
    question: "Which sentence accurately expresses frustration: 'Even though I studied hard, I failed the test'?",
    options: [
      "いっしょうけんめい べんきょうした のに、テスト に おちました。",
      "いっしょうけんめい べんきょうした ので、テスト に おちました。",
      "いっしょうけんめい べんきょうした から、テスト に おちました。",
      "いっしょうけんめい べんきょうする ため に、テスト に おちました。"
    ],
    correctAnswer: 0,
    explanation: "～のに expresses unexpected contrast ('even though'), whereas ので and から express cause/reason."
  },
  {
    id: 'n4-exam-17',
    categoryLabel: 'EXPECTATION (HAZU DESU)',
    type: 'multiple-choice',
    prompt: "Choose the best completion for a logical expectation: 'Ms. Tanaka left home early, so she ___ soon.'",
    question: "たなかさん は はやく いえ を でましたから、もうすぐ ＿＿＿＿＿。",
    options: [
      "つく はず です",
      "つく わけがない です",
      "つきたい です",
      "つかないで います"
    ],
    correctAnswer: 0,
    explanation: "Dictionary form + はず です indicates strong logical expectation based on known evidence ('should arrive soon')."
  },
  {
    id: 'n4-exam-18',
    categoryLabel: 'OBLIGATION (NAKEREBA NARIMASEN)',
    type: 'multiple-choice',
    prompt: "How do you say 'I have to submit the report by tomorrow'?",
    question: "How do you say 'I have to submit the report by tomorrow'?",
    options: [
      "あした まで に レポート を ださなければなりません。",
      "あした まで に レポート を だしてもいいです。",
      "あした まで に レポート を だしたことがあります。",
      "あした まで に レポート を ださないほうがいいです。"
    ],
    correctAnswer: 0,
    explanation: "Verb-nai stem + なければなりません expresses necessity or obligation ('must / have to')."
  },
  {
    id: 'n4-exam-19',
    categoryLabel: 'CONDITIONAL: CONTEXTUAL ADVICE',
    type: 'multiple-choice',
    prompt: "Choose the most natural sentence to give advice on someone's stated plan: 'If you are going to Kyoto, I recommend Kinkakuji.'",
    question: "Choose the most natural sentence to give advice on someone's stated plan: 'If you are going to Kyoto, I recommend Kinkakuji.'",
    options: [
      "きょうと へ いく なら、きんかくじ が おすすめ です。",
      "きょうと へ いく のに、きんかくじ が おすすめ です。",
      "きょうと へ いく ので、きんかくじ が おすすめ です。",
      "きょうと へ いっても、きんかくじ が おすすめ です。"
    ],
    correctAnswer: 0,
    explanation: "Plain clause + なら picks up a listener's stated plan or topic ('If it's the case that you're going to Kyoto...') to offer advice."
  },
  {
    id: 'n4-exam-20',
    categoryLabel: 'CAUSATIVE-PASSIVE (使役受身)',
    type: 'multiple-choice',
    prompt: "How do you express 'I was forced to wait for two hours at the airport'?",
    question: "How do you express 'I was forced to wait for two hours at the airport'?",
    options: [
      "くうこう で 2じかん も またされました。",
      "くうこう で 2じかん も またせました。",
      "くうこう で 2じかん も まてました。",
      "くうこう で 2じかん も まってもらいました。"
    ],
    correctAnswer: 0,
    explanation: "Causative-passive (またされました from まつ) means 'was made/forced to wait'."
  },
  {
    id: 'n4-exam-21',
    categoryLabel: 'PASSIVE VOICE: CREATOR (～によって)',
    type: 'multiple-choice',
    prompt: "Choose the formal passive sentence for: 'The Tale of Genji was written by Murasaki Shikibu.'",
    question: "Choose the formal passive sentence for: 'The Tale of Genji was written by Murasaki Shikibu.'",
    options: [
      "げんじものがたり は むらさきしきぶ によって かかれました。",
      "げんじものがたり は むらさきしきぶ によって かかせました。",
      "げんじものがたり は むらさきしきぶ に かきました。",
      "げんじものがたり は むらさきしきぶ によって よめました。"
    ],
    correctAnswer: 0,
    explanation: "Historical works and inventions created by a person take Author によって + Verb-passive (かかれました)."
  },
  {
    id: 'n4-exam-22',
    categoryLabel: 'PERMISSIVE CAUSATIVE (～させてください)',
    type: 'multiple-choice',
    prompt: "How do you politely ask permission: 'Please let me take the day off tomorrow'?",
    question: "How do you politely ask permission: 'Please let me take the day off tomorrow'?",
    options: [
      "あした やすませてください。",
      "あした やすまれてください。",
      "あした やすみさせてください。",
      "あした やすんだほうがいいです。"
    ],
    correctAnswer: 0,
    explanation: "Group 1 causative (やすませる from やすむ) + てください politely asks 'Please let me rest / take off'."
  },
  {
    id: 'n4-exam-23',
    categoryLabel: 'PASSIVE CONJUGATION',
    type: 'multiple-choice',
    prompt: "What is the polite passive form of the Group 1 verb 'つくります' (to make/produce)?",
    question: "What is the polite passive form of the Group 1 verb 'つくります' (to make/produce)?",
    options: [
      "つくられます (tsukuraremasu)",
      "つくれます (tsukuremasu)",
      "つくらせます (tsukurasemasu)",
      "つくらられます (tsukurararemasu)"
    ],
    correctAnswer: 0,
    explanation: "Group 1 verbs change final -u to -a + れます: つくる -> つくられます ('is made / built')."
  },
  {
    id: 'n4-exam-24',
    categoryLabel: 'AUXILIARY VERBS (～てしまう)',
    type: 'multiple-choice',
    prompt: "Which form conveys regret over an accidental mistake: 'I accidentally left my umbrella on the train'?",
    question: "でんしゃ に かさ を ＿＿＿＿＿。",
    options: [
      "わすれてしまいました",
      "わすれてみました",
      "わすれておきました",
      "わすれてありました"
    ],
    correctAnswer: 0,
    explanation: "Verb-te + しまいました expresses an unintended or regrettable action ('ended up leaving / accidentally forgot')."
  },
  {
    id: 'n4-exam-25',
    categoryLabel: 'RESPECTFUL SPEECH (SONKEIGO)',
    type: 'multiple-choice',
    prompt: "Which respectful (Sonkeigo) verb is used to politely ask a guest: 'What would you like to eat or drink?'",
    question: "おきゃくさま、なに を ＿＿＿＿＿か。",
    options: [
      "めしあがります",
      "いただきます",
      "まいります",
      "もうします"
    ],
    correctAnswer: 0,
    explanation: "めしあがります (召し上がります) is the respectful Sonkeigo verb for eating and drinking (used for guests/superiors)."
  },
  {
    id: 'n4-exam-26',
    categoryLabel: 'TRYING: TE-MIRU VS YOU-TO-SURU',
    type: 'multiple-choice',
    prompt: "Which sentence means 'I will try eating natto (to see what it tastes like)'?",
    question: "Which sentence means 'I will try eating natto (to see what it tastes like)'?",
    options: [
      "なっとう を たべてみます。",
      "なっとう を たべようとします。",
      "なっとう を たべておきます。",
      "なっとう を たべてしまいます。"
    ],
    correctAnswer: 0,
    explanation: "V-て + みます means trying an experience to see how it turns out. ～ようとします means attempting an effortful action or being about to."
  },
  {
    id: 'n4-exam-27',
    categoryLabel: 'TIME: NAGARA VS AIDA NI',
    type: 'multiple-choice',
    prompt: "Complete the sentence where two different people are involved: 'While the baby is sleeping, the mother cleans the room.'",
    question: "あかちゃん が ねている ＿＿＿＿＿、はは は へや を そうじします。",
    options: [
      "あいだ に",
      "ながら",
      "まえ に",
      "ところ"
    ],
    correctAnswer: 0,
    explanation: "Use ～あいだに when an action happens within a time window (allows different subjects). ～ながら requires the exact same subject doing two actions simultaneously."
  },
  {
    id: 'n4-exam-28',
    categoryLabel: 'TIMING: BAKARI VS TOKORO',
    type: 'multiple-choice',
    prompt: "How do you say 'I am just about to leave the house now'?",
    question: "いま から いえ を でる ＿＿＿＿＿ です。",
    options: [
      "ところ",
      "ばかり",
      "はず",
      "もの"
    ],
    correctAnswer: 0,
    explanation: "Dictionary form + ところです expresses an action about to happen right now ('just about to'). ～たばかり only attaches to the past た-form."
  },
  {
    id: 'n4-exam-29',
    categoryLabel: 'N4 ADJECTIVE CONJUGATION',
    type: 'multiple-choice',
    prompt: "Choose the correct past negative form of いい (good): 'The weather yesterday was not good.'",
    question: "きのう は てんき が ＿＿＿＿＿。",
    options: [
      "よくなかった です",
      "いくなかった です",
      "いいじゃなかった です",
      "よかったない です"
    ],
    correctAnswer: 0,
    explanation: "いい conjugates from its stem よい: よくない (not good) → よくなかった (was not good)."
  },
  {
    id: 'n4-exam-30',
    categoryLabel: 'INDIRECT QUESTIONS (～かどうか)',
    type: 'multiple-choice',
    prompt: "Choose the grammatical sentence for: 'I don't know whether he will come tomorrow.'",
    question: "Choose the grammatical sentence for: 'I don't know whether he will come tomorrow.'",
    options: [
      "かれ が あした くる か どうか わかりません。",
      "かれ が あした くる だ か どうか わかりません。",
      "かれ が あした くる どうか わかりません。",
      "いつ かれ が くる か どうか わかりません。"
    ],
    correctAnswer: 0,
    explanation: "Yes/no indirect questions use Plain form + かどうか. Question words like いつ cannot be combined with かどうか (use いつ来るか)."
  },
  {
    id: 'n4-exam-31',
    categoryLabel: 'N4 KANJI READING',
    type: 'multiple-choice',
    prompt: "What is the correct reading for 「習慣」 in: 「毎朝 走る [習慣] が あります」?",
    question: "What is the correct reading for 「習慣」 in: 「毎朝 走る [習慣] が あります」?",
    options: [
      "しゅうかん (shuukan)",
      "しゅうけん (shuuken)",
      "じゅうかん (juukan)",
      "しゅかん (shukan)"
    ],
    correctAnswer: 0,
    explanation: "「習慣」is read「しゅうかん」(habit / custom)."
  },
  {
    id: 'n4-exam-32',
    categoryLabel: 'LIMITATION (～しか vs ～だけ)',
    type: 'multiple-choice',
    prompt: "Complete the sentence highlighting scarcity: 'I only have 500 yen left.'",
    question: "さいふ に 500えん ＿＿＿＿＿ ありません。",
    options: [
      "しか",
      "だけ",
      "も",
      "こそ"
    ],
    correctAnswer: 0,
    explanation: "～しか always pairs with a negative verb (ありません) to express 'only / nothing more than'."
  }
];

export function generateN4LevelExamQuestions(count = 25) {
  const shuffled = shuffle(curatedN4ExamQuestions);
  return shuffled.slice(0, count);
}

export const n4LevelExamLesson = {
  id: 'n4-level-exam',
  number: 'FINAL',
  section: 'exam',
  title: 'JLPT N4 Comprehensive Level Exam',
  shortTitle: 'JLPT N4 Level Exam',
  subtitle: 'The capstone certification exam covering all N4 lessons. Score 80%+ to unlock JLPT N3.',
  shortDescription: '25 randomized questions drawn from a 32-item N4 bank covering grammar, voice, verbs, adjectives, kanji, and nuance.',
  isExam: true,
  passingScore: 80,
  rules: [
    {
      title: 'Exam Structure & Content Domains',
      formula: 'Conditionals & Clauses • Voice & Mood (Passive/Causative) • Verbs, Aspect & Adjectives • Kanji, Keigo & Nuance',
      explanation: 'Evaluates complete competence across a 32-question curated N4 bank (25 randomized items per attempt) covering conditionals, voice, verb aspect, adjectives, kanji readings, and keigo.'
    },
    {
      title: 'Passing Threshold & Progression',
      formula: 'Score 80% (20 / 25 questions) or higher to earn N4 certification and unlock JLPT N3.',
      explanation: 'Once passed, the JLPT N3 curriculum transition is unlocked on your dashboard. You may retake the exam anytime to improve your score.'
    }
  ],
  tables: [
    {
      title: 'JLPT N4 Exam Domains (32-Item Curated Bank → 25 per Attempt)',
      headers: ['Domain', 'Topics Covered', 'Bank Pool'],
      rows: [
        ['Conditionals & Clauses', '～たら, ～ば, ～なら, ～のに, ～はず, ～かどうか, sentence building', '9 items'],
        ['Voice & Mood', 'Passive (受身 / によって), Causative (使役), Causative-Passive, Giving/Receiving', '7 items'],
        ['Verbs, Aspect & Adjectives', 'Potential, Volitional, Compound verbs, Transitive pairs, ～てみる/～ところ, Adjectives', '9 items'],
        ['Kanji, Keigo & Nuance', 'Essential N4 kanji readings, Sonkeigo/Kenjougo, ～しか vs ～だけ, ～ながら vs ～間に', '7 items']
      ]
    }
  ],
  quiz: generateN4LevelExamQuestions(25)
};
