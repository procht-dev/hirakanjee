/**
 * AI Configuration & Architecture Module
 *
 * Monetization & Access Strategy:
 * - Built-in offline inference powered by local Qwen 2.5 1.5B Instruct GGUF.
 * - Currently fully unlocked for development & testing.
 * - In the future, 'isPremiumUnlocked' can be tied to license key verification,
 *   subscription token, or in-app purchase validation without altering the core logic.
 */

export const AI_CONFIG = {
  // Flag for premium access gating (set to true now for full accessibility)
  isPremiumUnlocked: true,

  // Metadata
  engineName: 'llama.cpp Local Runner',
  modelName: 'Qwen 2.5 1.5B Instruct (4-bit Q4_K_M)',
  serverHost: '127.0.0.1',
  serverPort: 8080,
  isOffline: true,

  // Feature Flags
  features: {
    sentenceCoach: {
      id: 'sentence-coach',
      title: 'AI Japanese Sentence Coach',
      status: 'active', // 'active' | 'beta' | 'placeholder'
      requiresPremium: false,
    },
    quizMistakeCoach: {
      id: 'quiz-mistake-coach',
      title: 'Ask AI Coach (Quiz Explanations)',
      status: 'placeholder', // Built-in placeholder ready for customization
      requiresPremium: false,
    },
    conversationalDrawer: {
      id: 'conversational-drawer',
      title: 'AI Conversational Practice Drawer',
      status: 'placeholder', // Built-in placeholder ready for customization
      requiresPremium: false,
    },
  },

  // Conversation Scenarios for Feature 3
  conversationScenarios: [
    {
      id: 'ramen-shop',
      title: 'Ordering at a Ramen Shop',
      level: 'JLPT N5',
      partnerRole: 'Ramen Shop Clerk (店員)',
      partnerInitialMessage: 'いらっしゃいませ！何名様ですか？ (Welcome! How many people?)',
      suggestions: [
        '一人です。(One person.)',
        '二人です。(Two people.)',
        'おすすめは何ですか？ (What do you recommend?)',
      ],
      systemInstruction: 'You are a friendly ramen shop staff in Tokyo. Speak in simple, polite Japanese (Desu/Masu) suitable for N5 learners. Keep responses under 2 sentences. Always provide English translation in parentheses.',
    },
    {
      id: 'station-directions',
      title: 'Asking for Directions at Shinjuku Station',
      level: 'JLPT N5-N4',
      partnerRole: 'Station Attendant (駅員)',
      partnerInitialMessage: 'はい、どうなさいましたか？ (Yes, how can I help you?)',
      suggestions: [
        'すみません、山手線はどこですか？ (Excuse me, where is the Yamanote line?)',
        '切符売り場はどこですか？ (Where is the ticket counter?)',
        'トイレはどこにありますか？ (Where is the restroom?)',
      ],
      systemInstruction: 'You are a helpful train station attendant at Shinjuku Station. Give clear, polite directions in simple Japanese with English translations in parentheses.',
    },
    {
      id: 'hotel-checkin',
      title: 'Hotel Check-in',
      level: 'JLPT N4',
      partnerRole: 'Hotel Receptionist (フロント係)',
      partnerInitialMessage: 'いらっしゃいませ、ご宿泊ですね。ご予約のお名前をお願いします。(Welcome. Checking in? May I have the name for the reservation?)',
      suggestions: [
        '田中と申します。チェックインをお願いします。(I am Tanaka. Check-in please.)',
        '予約の確認メールを見せます。(I will show the reservation confirmation email.)',
        '荷物を預かってもらえますか？ (Could you hold my luggage?)',
      ],
      systemInstruction: 'You are a courteous Japanese hotel receptionist. Speak polite keigo/teineigo suitable for N4 learners, with English explanations in parentheses.',
    },
  ],

  // Sample prompt chips for Feature 1 (Sentence Coach)
  sentenceCoachExamples: [
    {
      title: 'Daily Routine',
      japanese: 'わたしは まいあさ 7じに あさごはんを たべます。',
      english: 'I eat breakfast at 7:00 every morning.',
      focus: 'Particles は, に, を & Masu verb form',
    },
    {
      title: 'Weekend Travel',
      japanese: 'らいしゅう ともだちと でんしゃで とうきょうへ いきます。',
      english: 'Next week I will go to Tokyo by train with my friend.',
      focus: 'Direction particle へ, accompaniment と, tool/means で',
    },
    {
      title: 'Past Tense & Reason',
      japanese: 'きのうは とても さむかったので、あたたかい おちゃを のみました。',
      english: 'Yesterday was very cold, so I drank warm tea.',
      focus: 'Past-i adjective かった, reasoning ので, past verb ました',
    },
    {
      title: 'Preferences & Likes',
      japanese: 'わたしは にほんの アニメと おんがくが だいすきです。',
      english: 'I love Japanese anime and music.',
      focus: 'Target of emotion particle が with だいすき',
    },
    {
      title: 'Location & Existence',
      japanese: 'へやの なかに つくえと いすが あります。',
      english: 'There are desks and chairs inside the room.',
      focus: 'Location particle に with inanimate existence あります',
    },
    {
      title: 'Friendly Invitation',
      japanese: 'こんばん いっしょに おいしい すしを たべませんか。',
      english: "Won't you eat delicious sushi together tonight?",
      focus: 'Polite invitation ませんか with adverbial time こんばん',
    },
  ],
};

/**
 * Check if the user has access to a specific AI feature.
 * Ready for future license or subscription verification.
 */
export function hasAiAccess(featureId) {
  if (AI_CONFIG.isPremiumUnlocked) return true;
  const feature = Object.values(AI_CONFIG.features).find((f) => f.id === featureId);
  return feature ? !feature.requiresPremium : false;
}
