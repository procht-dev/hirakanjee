import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams, useLocation, useNavigate } from 'react-router-dom';
import {
  AiOutlineArrowLeft,
  AiOutlineSound,
  AiOutlineCheckCircle,
  AiOutlineRight,
  AiOutlineReload,
  AiOutlineDashboard,
  AiOutlineCheck,
  AiOutlineLock,
  AiOutlineBulb,
  AiOutlineBook,
  AiOutlineDown,
  AiOutlineUp,
  AiOutlineCompass,
} from 'react-icons/ai';
import DrawingCanvas from '../components/DrawingCanvas';
import StrokeOrderPlayer, { getStrokeDataForChar } from '../components/character/StrokeOrderPlayer';
import { kanjiAllData } from '../data/kanjiAllData';
import { getCharacterMnemonicData } from '../data/characterMnemonicsData';
import { speakJapanese } from '../utils/audio';
import { sfx } from '../utils/sfx';
import { isKanjiUnlocked } from '../utils/progression';
import ConfirmModal from '../components/ConfirmModal';
import './CharacterPracticePage.css';

const hiraganaChars = [
  // 46 Basic Gojuon
  { char: 'あ', romaji: 'a', strokes: 3 }, { char: 'い', romaji: 'i', strokes: 2 }, { char: 'う', romaji: 'u', strokes: 2 }, { char: 'え', romaji: 'e', strokes: 2 }, { char: 'お', romaji: 'o', strokes: 3 },
  { char: 'か', romaji: 'ka', strokes: 3 }, { char: 'き', romaji: 'ki', strokes: 4 }, { char: 'く', romaji: 'ku', strokes: 1 }, { char: 'け', romaji: 'ke', strokes: 3 }, { char: 'こ', romaji: 'ko', strokes: 2 },
  { char: 'さ', romaji: 'sa', strokes: 3 }, { char: 'し', romaji: 'shi', strokes: 1 }, { char: 'す', romaji: 'su', strokes: 2 }, { char: 'せ', romaji: 'se', strokes: 3 }, { char: 'そ', romaji: 'so', strokes: 1 },
  { char: 'た', romaji: 'ta', strokes: 4 }, { char: 'ち', romaji: 'chi', strokes: 2 }, { char: 'つ', romaji: 'tsu', strokes: 1 }, { char: 'て', romaji: 'te', strokes: 1 }, { char: 'と', romaji: 'to', strokes: 2 },
  { char: 'な', romaji: 'na', strokes: 4 }, { char: 'に', romaji: 'ni', strokes: 3 }, { char: 'ぬ', romaji: 'nu', strokes: 2 }, { char: 'ね', romaji: 'ne', strokes: 2 }, { char: 'の', romaji: 'no', strokes: 1 },
  { char: 'は', romaji: 'ha', strokes: 3 }, { char: 'ひ', romaji: 'hi', strokes: 1 }, { char: 'ふ', romaji: 'fu', strokes: 4 }, { char: 'へ', romaji: 'he', strokes: 1 }, { char: 'ほ', romaji: 'ho', strokes: 4 },
  { char: 'ま', romaji: 'ma', strokes: 3 }, { char: 'み', romaji: 'mi', strokes: 2 }, { char: 'む', romaji: 'mu', strokes: 3 }, { char: 'め', romaji: 'me', strokes: 2 }, { char: 'も', romaji: 'mo', strokes: 3 },
  { char: 'や', romaji: 'ya', strokes: 3 }, { char: 'ゆ', romaji: 'yu', strokes: 2 }, { char: 'よ', romaji: 'yo', strokes: 2 },
  { char: 'ら', romaji: 'ra', strokes: 2 }, { char: 'り', romaji: 'ri', strokes: 2 }, { char: 'る', romaji: 'ru', strokes: 1 }, { char: 'れ', romaji: 're', strokes: 2 }, { char: 'ろ', romaji: 'ro', strokes: 1 },
  { char: 'わ', romaji: 'wa', strokes: 2 }, { char: 'を', romaji: 'wo', strokes: 3 }, { char: 'ん', romaji: 'n', strokes: 1 },
  // 25 Dakuon & Handakuon
  { char: 'が', romaji: 'ga', strokes: 5 }, { char: 'ぎ', romaji: 'gi', strokes: 6 }, { char: 'ぐ', romaji: 'gu', strokes: 3 }, { char: 'げ', romaji: 'ge', strokes: 5 }, { char: 'ご', romaji: 'go', strokes: 4 },
  { char: 'ざ', romaji: 'za', strokes: 5 }, { char: 'じ', romaji: 'ji', strokes: 3 }, { char: 'ず', romaji: 'zu', strokes: 4 }, { char: 'ぜ', romaji: 'ze', strokes: 5 }, { char: 'ぞ', romaji: 'zo', strokes: 3 },
  { char: 'だ', romaji: 'da', strokes: 6 }, { char: 'ぢ', romaji: 'di', strokes: 4 }, { char: 'づ', romaji: 'du', strokes: 3 }, { char: 'で', romaji: 'de', strokes: 3 }, { char: 'ど', romaji: 'do', strokes: 4 },
  { char: 'ば', romaji: 'ba', strokes: 5 }, { char: 'び', romaji: 'bi', strokes: 3 }, { char: 'ぶ', romaji: 'bu', strokes: 6 }, { char: 'べ', romaji: 'be', strokes: 3 }, { char: 'ぼ', romaji: 'bo', strokes: 6 },
  { char: 'ぱ', romaji: 'pa', strokes: 4 }, { char: 'ぴ', romaji: 'pi', strokes: 2 }, { char: 'ぷ', romaji: 'pu', strokes: 5 }, { char: 'ぺ', romaji: 'pe', strokes: 2 }, { char: 'ぽ', romaji: 'po', strokes: 5 },
];

const katakanaChars = [
  // 46 Basic Gojuon
  { char: 'ア', romaji: 'a', strokes: 2 }, { char: 'イ', romaji: 'i', strokes: 2 }, { char: 'ウ', romaji: 'u', strokes: 3 }, { char: 'エ', romaji: 'e', strokes: 3 }, { char: 'オ', romaji: 'o', strokes: 3 },
  { char: 'カ', romaji: 'ka', strokes: 2 }, { char: 'キ', romaji: 'ki', strokes: 3 }, { char: 'ク', romaji: 'ku', strokes: 2 }, { char: 'ケ', romaji: 'ke', strokes: 3 }, { char: 'コ', romaji: 'ko', strokes: 2 },
  { char: 'サ', romaji: 'sa', strokes: 3 }, { char: 'シ', romaji: 'shi', strokes: 3 }, { char: 'ス', romaji: 'su', strokes: 2 }, { char: 'セ', romaji: 'se', strokes: 2 }, { char: 'ソ', romaji: 'so', strokes: 2 },
  { char: 'タ', romaji: 'ta', strokes: 3 }, { char: 'チ', romaji: 'chi', strokes: 3 }, { char: 'ツ', romaji: 'tsu', strokes: 3 }, { char: 'テ', romaji: 'te', strokes: 3 }, { char: 'ト', romaji: 'to', strokes: 2 },
  { char: 'ナ', romaji: 'na', strokes: 2 }, { char: 'ニ', romaji: 'ni', strokes: 2 }, { char: 'ヌ', romaji: 'nu', strokes: 2 }, { char: 'ネ', romaji: 'ne', strokes: 4 }, { char: 'ノ', romaji: 'no', strokes: 1 },
  { char: 'ハ', romaji: 'ha', strokes: 2 }, { char: 'ヒ', romaji: 'hi', strokes: 2 }, { char: 'フ', romaji: 'fu', strokes: 1 }, { char: 'ヘ', romaji: 'he', strokes: 1 }, { char: 'ホ', romaji: 'ho', strokes: 4 },
  { char: 'マ', romaji: 'ma', strokes: 2 }, { char: 'ミ', romaji: 'mi', strokes: 3 }, { char: 'ム', romaji: 'mu', strokes: 2 }, { char: 'メ', romaji: 'me', strokes: 2 }, { char: 'モ', romaji: 'mo', strokes: 3 },
  { char: 'ヤ', romaji: 'ya', strokes: 2 }, { char: 'ユ', romaji: 'yu', strokes: 2 }, { char: 'ヨ', romaji: 'yo', strokes: 3 },
  { char: 'ラ', romaji: 'ra', strokes: 2 }, { char: 'リ', romaji: 'ri', strokes: 2 }, { char: 'ル', romaji: 'ru', strokes: 2 }, { char: 'レ', romaji: 're', strokes: 1 }, { char: 'ロ', romaji: 'ro', strokes: 3 },
  { char: 'ワ', romaji: 'wa', strokes: 2 }, { char: 'ヲ', romaji: 'wo', strokes: 3 }, { char: 'ン', romaji: 'n', strokes: 2 },
  // 25 Dakuon & Handakuon
  { char: 'ガ', romaji: 'ga', strokes: 4 }, { char: 'ギ', romaji: 'gi', strokes: 5 }, { char: 'グ', romaji: 'gu', strokes: 4 }, { char: 'ゲ', romaji: 'ge', strokes: 5 }, { char: 'ゴ', romaji: 'go', strokes: 4 },
  { char: 'ザ', romaji: 'za', strokes: 5 }, { char: 'ジ', romaji: 'ji', strokes: 5 }, { char: 'ズ', romaji: 'zu', strokes: 4 }, { char: 'ゼ', romaji: 'ze', strokes: 4 }, { char: 'ゾ', romaji: 'zo', strokes: 4 },
  { char: 'ダ', romaji: 'da', strokes: 5 }, { char: 'ヂ', romaji: 'di', strokes: 5 }, { char: 'ヅ', romaji: 'du', strokes: 5 }, { char: 'デ', romaji: 'de', strokes: 5 }, { char: 'ド', romaji: 'do', strokes: 4 },
  { char: 'バ', romaji: 'ba', strokes: 4 }, { char: 'ビ', romaji: 'bi', strokes: 4 }, { char: 'ブ', romaji: 'bu', strokes: 3 }, { char: 'ベ', romaji: 'be', strokes: 3 }, { char: 'ボ', romaji: 'bo', strokes: 6 },
  { char: 'パ', romaji: 'pa', strokes: 3 }, { char: 'ピ', romaji: 'pi', strokes: 3 }, { char: 'プ', romaji: 'pu', strokes: 2 }, { char: 'ペ', romaji: 'pe', strokes: 2 }, { char: 'ポ', romaji: 'po', strokes: 5 },
];

const EXTRA_KANA_ROMAJI = {
  きゃ: 'kya', きゅ: 'kyu', きょ: 'kyo',
  しゃ: 'sha', しゅ: 'shu', しょ: 'sho',
  ちゃ: 'cha', ちゅ: 'chu', ちょ: 'cho',
  にゃ: 'nya', にゅ: 'nyu', にょ: 'nyo',
  ひゃ: 'hya', ひゅ: 'hyu', ひょ: 'hyo',
  みゃ: 'mya', みゅ: 'myu', みょ: 'myo',
  りゃ: 'rya', りゅ: 'ryu', りょ: 'ryo',
  キャ: 'kya', キュ: 'kyu', キョ: 'kyo',
  シャ: 'sha', シュ: 'shu', ショ: 'sho',
  チャ: 'cha', チュ: 'chu', チョ: 'cho',
  ニャ: 'nya', ニュ: 'nyu', ニョ: 'nyo',
  ヒャ: 'hya', ヒュ: 'hyu', ヒョ: 'hyo',
  ミャ: 'mya', ミュ: 'myu', ミョ: 'myo',
  リャ: 'rya', リュ: 'ryu', リョ: 'ryo',
  ヴ: 'vu', ー: 'prolonged vowel mark',
};

const kanjiChars = kanjiAllData.map((k) => ({
  char: k.char,
  romaji: k.meaning,
  strokes: k.strokes,
  meaning: k.meaning,
  onyomi: k.onyomi,
  kunyomi: k.kunyomi,
  level: k.level || 'N5',
  examples: k.examples || [],
}));

const shuffle = (arr) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const labelForScript = (script) => {
  if (script === 'katakana') return 'Katakana';
  if (script === 'kanji') return 'Kanji';
  return 'Hiragana';
};

const getCharPedagogyData = (target, script) => {
  if (script === 'kanji') {
    return {
      mnemonic: `Kanji '${target.char}' (${target.meaning}) has ${target.strokes} strokes. Focus on balanced radical hierarchy and square quadrant balance.`,
      directions: [
        `1. Follow top-to-bottom and left-to-right stroke hierarchy.`,
        `2. Center each radical cleanly inside the guide quadrant.`,
      ],
      useCases: (target.examples && target.examples.length > 0
        ? target.examples
        : [{ word: target.char, reading: target.onyomi || target.meaning, meaning: target.meaning }]
      ).slice(0, 3).map((ex) => ({
        word: ex.word || target.char,
        reading: ex.reading || target.onyomi || target.meaning,
        meaning: ex.meaning || target.meaning,
      })),
    };
  }
  const mData = getCharacterMnemonicData(target.char, script);
  if (mData) return mData;
  return {
    mnemonic: `Focus on the distinctive curved contours and stroke proportions of '${target.char}' (${target.romaji}).`,
    directions: [`1. Standard stroke sequence for '${target.char}'.`],
    useCases: [{ word: target.char, reading: target.romaji, meaning: `Phonetic sound /${target.romaji}/` }],
  };
};

/**
 * Builds a dedicated 6-step multi-modal mastery progression:
 * 1. Visual Mnemonic & Direction Discovery
 * 2. Guided Stroke Tracing
 * 3. Visual Discrimination Drill
 * 4. Real-World Words & Use-Cases
 * 5. Memory Recall Freehand
 * 6. Final AI Mastery Challenge
 */
const buildCharacterLesson = (chars, targetChar, script) => {
  const target = chars.find((item) => item.char === targetChar) || chars[0];
  const others = chars.filter((item) => item.char !== target.char);
  const distractors = shuffle(others).slice(0, 3);
  const scriptName = labelForScript(script);
  const pedData = getCharPedagogyData(target, script);

  return [
    {
      step: 1,
      type: 'mnemonic-intro',
      target: target.char,
      item: target,
      title: 'Step 1: Visual Mnemonic & Stroke Direction',
      prompt: `Discover '${target.char}' (${target.romaji}): Visual mnemonic story, directional guide, and native pronunciation.`,
      pedData,
    },
    {
      step: 2,
      type: 'trace-overlay',
      target: target.char,
      item: target,
      title: 'Step 2: Guided Stroke Tracing',
      prompt: `Trace '${target.char}' following the directional stroke outline`,
      showWatermark: true,
      pedData,
    },
    {
      step: 3,
      type: 'choice',
      target: target.char,
      item: target,
      title: 'Step 3: Visual Discrimination Drill',
      prompt: `Which ${scriptName} character represents '${target.romaji}'?`,
      options: shuffle([target, ...distractors]),
      pedData,
    },
    {
      step: 4,
      type: 'vocabulary-usecase',
      target: target.char,
      item: target,
      title: 'Step 4: Real-World Words & Use-Cases',
      prompt: `Authentic Japanese words featuring '${target.char}'`,
      useCases: pedData.useCases || [],
      pedData,
    },
    {
      step: 5,
      type: 'prompt',
      target: target.char,
      item: target,
      title: 'Step 5: Memory Recall Freehand',
      prompt: `Write the ${scriptName} for '${target.romaji}' from memory without guidelines`,
      showWatermark: false,
      pedData,
    },
    {
      step: 6,
      type: 'mastery',
      target: target.char,
      item: target,
      title: 'Step 6: Final AI Mastery Challenge',
      prompt: `Mastery Challenge: Draw '${target.char}' cleanly for ETLC neural AI evaluation`,
      showWatermark: false,
      pedData,
    },
  ];
};

export default function CharacterPracticePage() {
  const { script = 'hiragana', char } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const isFromDashboard = searchParams.get('from') === 'dashboard' || location.state?.from === 'dashboard';

  const [questionIndex, setQuestionIndex] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [completed, setCompleted] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [choiceFeedback, setChoiceFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);

  // Scores and evaluation stats
  const [stepScores, setStepScores] = useState({});
  const [finalFeedback, setFinalFeedback] = useState(null);
  const [latestSrsInfo, setLatestSrsInfo] = useState(null);
  const [srsCreditStatus, setSrsCreditStatus] = useState(null); // 'credited' | 'skipped-all' | 'already-credited'
  const [isStepTransitioning, setIsStepTransitioning] = useState(false);
  const [redirectCountdown, setRedirectCountdown] = useState(4);
  const [isRedirectPaused, setIsRedirectPaused] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const handleExitClick = (e) => {
    if (questionIndex > 0 && !completed) {
      e.preventDefault();
      setShowExitConfirm(true);
      return;
    }
  };

  const handleConfirmExit = () => {
    setShowExitConfirm(false);
    navigate(isFromDashboard ? '/dashboard' : `/learn/${script}`);
  };

  const isValidScript = ['hiragana', 'katakana', 'kanji'].includes(script);

  const scriptCharList = useMemo(() => {
    if (script === 'katakana') return katakanaChars;
    if (script === 'kanji') return kanjiChars;
    return hiraganaChars;
  }, [script]);

  const decodedTarget = useMemo(() => {
    try {
      const str = decodeURIComponent(char || '');
      return { str, malformed: false };
    } catch (e) {
      return { str: '', malformed: true };
    }
  }, [char]);

  const targetCharObj = useMemo(() => {
    if (decodedTarget.malformed || !decodedTarget.str) return null;
    const targetStr = decodedTarget.str;
    const exactMatch = scriptCharList.find((item) => item.char === targetStr);
    if (exactMatch) return exactMatch;
    if (EXTRA_KANA_ROMAJI[targetStr]) {
      return { char: targetStr, romaji: EXTRA_KANA_ROMAJI[targetStr], strokes: null };
    }
    return null;
  }, [scriptCharList, decodedTarget]);

  const currentIndex = targetCharObj
    ? scriptCharList.findIndex((item) => item.char === targetCharObj.char)
    : -1;
  const nextCharObj =
    currentIndex >= 0 && currentIndex + 1 < scriptCharList.length
      ? scriptCharList[currentIndex + 1]
      : null;

  const hasRecordedCompletionRef = useRef(false);
  const gradedDrawStepsRef = useRef(new Set());
  const isStepTransitioningRef = useRef(false);
  const advanceTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, []);

  // Initialize lesson that strictly sticks to the selected character
  useEffect(() => {
    if (!scriptCharList.length || !targetCharObj) return;
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    hasRecordedCompletionRef.current = false;
    gradedDrawStepsRef.current = new Set();
    isStepTransitioningRef.current = false;
    setIsStepTransitioning(false);
    setSrsCreditStatus(null);
    const lessonSteps = buildCharacterLesson(scriptCharList, targetCharObj.char, script);
    setQuestions(lessonSteps);
    setCurrentQuestion(lessonSteps[0]);
    setQuestionIndex(0);
    setCompleted(false);
    setSelectedOption(null);
    setChoiceFeedback(null);
    setStepScores({});
    setFinalFeedback(null);
    setLatestSrsInfo(null);
    setRedirectCountdown(4);
    setIsRedirectPaused(false);
  }, [targetCharObj?.char, script, scriptCharList]);

  // Audio prompt step auto-play
  useEffect(() => {
    if (currentQuestion?.autoPlayAudio && targetCharObj) {
      speakJapanese(targetCharObj.kunyomi?.split(',')[0] || targetCharObj.char);
    }
  }, [currentQuestion, targetCharObj]);

  // Auto-redirect to dashboard when completed if review originated from dashboard
  useEffect(() => {
    if (!completed || !isFromDashboard || isRedirectPaused) return undefined;

    const timer = setInterval(() => {
      setRedirectCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [completed, isFromDashboard, isRedirectPaused]);

  useEffect(() => {
    if (completed && isFromDashboard && !isRedirectPaused && redirectCountdown <= 0) {
      navigate('/dashboard');
    }
  }, [completed, isFromDashboard, isRedirectPaused, redirectCountdown, navigate]);

  // Calculate final score metrics
  const scoreVals = Object.values(stepScores);
  const calculatedAvg = scoreVals.length > 0
    ? Math.round(scoreVals.reduce((acc, curr) => acc + curr, 0) / scoreVals.length)
    : 0;
  const hasFinalScore = typeof finalFeedback?.score === 'number' && Number.isFinite(finalFeedback.score);
  const finalScore = hasFinalScore
    ? Math.round(finalFeedback.score * 0.6 + calculatedAvg * 0.4)
    : calculatedAvg;

  // Record character mastery once per visit when at least one drawing step was genuinely graded
  useEffect(() => {
    if (!completed || !targetCharObj?.char || !script) return;
    if (gradedDrawStepsRef.current.size === 0) {
      setSrsCreditStatus('skipped-all');
      return;
    }
    if (hasRecordedCompletionRef.current) {
      setSrsCreditStatus('already-credited');
      return;
    }
    hasRecordedCompletionRef.current = true;
    setSrsCreditStatus('credited');

    const charVal = targetCharObj.char;
    const reviewScore = Number.isFinite(finalScore) ? Math.max(0, Math.min(100, finalScore)) : 0;
    const passed = reviewScore >= 70;

    if (window.db?.recordReview) {
      window.db.recordReview(script, charVal, reviewScore).catch((e) => {
        console.warn('Error recording review to SQLite:', e);
      });
    }

    try {
      const storageKey = `hirakanjee_${script}_mastery`;
      const current = JSON.parse(localStorage.getItem(storageKey) || '{}');
      current[charVal] = {
        mastery: reviewScore,
        srsStage: passed ? Math.max(current[charVal]?.srsStage || 1, 1) : (current[charVal]?.srsStage || 0),
        totalReviews: (current[charVal]?.totalReviews || 0) + 1,
        correctReviews: (current[charVal]?.correctReviews || 0) + (passed ? 1 : 0),
        learned: Boolean(current[charVal]?.learned || passed),
        lastPracticedAt: new Date().toISOString(),
      };
      localStorage.setItem(storageKey, JSON.stringify(current));
    } catch (e) {
      console.warn('Error saving mastery cache to localStorage:', e);
    }
  }, [completed, targetCharObj, script, finalScore]);

  const nextQuestion = () => {
    isStepTransitioningRef.current = false;
    setIsStepTransitioning(false);
    setQuestionIndex((prevIdx) => {
      const nextIdx = prevIdx + 1;
      if (nextIdx >= questions.length) {
        try {
          if (typeof sfx?.playVictory === 'function') {
            sfx.playVictory();
          } else if (typeof sfx?.playLevelUp === 'function') {
            sfx.playLevelUp();
          }
        } catch (err) {
          console.warn('Audio feedback error on lesson completion:', err);
        }
        setCompleted(true);
        return prevIdx;
      }
      setCurrentQuestion(questions[nextIdx]);
      setSelectedOption(null);
      setChoiceFeedback(null);
      setShowHint(false);
      return nextIdx;
    });
  };

  const handleChoiceSelect = (opt) => {
    if (isStepTransitioningRef.current || !currentQuestion) return;
    setSelectedOption(opt.char);
    if (opt.char === currentQuestion.target) {
      isStepTransitioningRef.current = true;
      setIsStepTransitioning(true);
      try { sfx?.playCorrect?.(); } catch (e) {}
      setChoiceFeedback({ isCorrect: true, text: `Correct! '${opt.char}' is '${opt.romaji}'.` });
      const choiceScore = choiceFeedback ? 75 : 100;
      setStepScores((prev) => ({ ...prev, [questionIndex]: choiceScore }));
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = setTimeout(() => nextQuestion(), 750);
    } else {
      try { sfx?.playIncorrect?.(); } catch (e) {}
      setChoiceFeedback({ isCorrect: false, text: `Not quite. That character is '${opt.char}'. Try again!` });
    }
  };

  const handleGradeComplete = (gradeData) => {
    if (isStepTransitioningRef.current || !gradeData || gradeData.error) return;
    const scoreVal = typeof gradeData.score === 'number' ? gradeData.score : (gradeData.isCorrect ? 100 : 0);
    gradedDrawStepsRef.current.add(questionIndex);
    setStepScores((prev) => ({ ...prev, [questionIndex]: scoreVal }));
    setFinalFeedback(gradeData);
    if (gradeData.srsInfo) {
      setLatestSrsInfo(gradeData.srsInfo);
    }

    if (gradeData.isCorrect || scoreVal >= 70) {
      isStepTransitioningRef.current = true;
      setIsStepTransitioning(true);
      try { sfx?.playCorrect?.(); } catch (e) {}
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = setTimeout(() => nextQuestion(), 850);
    } else {
      try { sfx?.playIncorrect?.(); } catch (e) {}
    }
  };

  const handleSkip = () => {
    if (isStepTransitioningRef.current) return;
    setStepScores((prev) => {
      if (prev[questionIndex] === undefined) {
        return { ...prev, [questionIndex]: 0 };
      }
      return prev;
    });
    nextQuestion();
  };

  const handleRestart = () => {
    if (!targetCharObj) return;
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    isStepTransitioningRef.current = false;
    setIsStepTransitioning(false);
    gradedDrawStepsRef.current = new Set();
    setSrsCreditStatus(null);
    const lessonSteps = buildCharacterLesson(scriptCharList, targetCharObj.char, script);
    setQuestions(lessonSteps);
    setCurrentQuestion(lessonSteps[0]);
    setQuestionIndex(0);
    setCompleted(false);
    setSelectedOption(null);
    setChoiceFeedback(null);
    setShowHint(false);
    setStepScores({});
    setFinalFeedback(null);
    setLatestSrsInfo(null);
    setRedirectCountdown(4);
    setIsRedirectPaused(false);
  };

  const progress = questions.length ? Math.round(((questionIndex + 1) / questions.length) * 100) : 0;

  const getPerformanceGrade = (score) => {
    if (score >= 95) return { grade: 'A+', label: 'Mastery Certified', rating: '' };
    if (score >= 88) return { grade: 'A', label: 'Excellent Form', rating: '' };
    if (score >= 80) return { grade: 'B+', label: 'Great Execution', rating: '' };
    if (score >= 70) return { grade: 'B', label: 'Solid Grasp', rating: '' };
    return { grade: 'Pass', label: 'Practice Recommended', rating: '' };
  };
  const perf = getPerformanceGrade(finalScore);

  const srsStageNumber = latestSrsInfo?.srsStage || 2;
  const getSrsStageData = (stg) => {
    if (stg <= 3) return { name: 'Apprentice', cls: 'stage-apprentice', desc: 'Stages 1–3 • Review in 4h to 1d' };
    if (stg <= 5) return { name: 'Guru', cls: 'stage-guru', desc: 'Stages 4–5 • Review in 3d to 1w' };
    if (stg <= 7) return { name: 'Master', cls: 'stage-master', desc: 'Stages 6–7 • Review in 2w to 1mo' };
    return { name: 'Burned', cls: 'stage-burned', desc: 'Stage 8 • Mastered permanently' };
  };
  const srsData = getSrsStageData(srsStageNumber);

  if (!isValidScript) {
    return (
      <div className="page-content" style={{ maxWidth: '640px', margin: '48px auto', textAlign: 'center' }}>
        <h2>Unsupported Script</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
          The script &ldquo;{script}&rdquo; is not available for handwriting practice.
        </p>
        <Link to="/learn/characters" className="btn-primary">
          Browse Character Scripts
        </Link>
      </div>
    );
  }

  if (!targetCharObj) {
    return (
      <div className="page-content practice-page">
        <div className="practice-card" style={{ textAlign: 'center', padding: '56px 24px' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '12px' }}>
            Character Not Found
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '480px', margin: '0 auto 24px', lineHeight: 1.6 }}>
            The requested {labelForScript(script)} character could not be found or the URL parameter is invalid.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to={`/learn/${script}`} className="btn btn-primary">
              Back to {labelForScript(script)} Table
            </Link>
            <Link to="/learn/characters" className="btn btn-secondary">
              Browse All Scripts
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isCharLocked = script === 'kanji' && !isKanjiUnlocked(targetCharObj?.level || 'N5');

  if (isCharLocked) {
    return (
      <div className="page-content practice-page">
        <div className="practice-header">
          <Link
            to={isFromDashboard ? '/dashboard' : `/learn/${script}`}
            className="back-link"
          >
            <AiOutlineArrowLeft className="back-icon" />
            <span>{isFromDashboard ? 'Exit to Dashboard' : 'Back to Kanji'}</span>
          </Link>
        </div>

        <div className="practice-card" style={{ textAlign: 'center', padding: '60px 24px' }}>
          <div style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>
            <AiOutlineLock size={56} />
          </div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '12px' }}>
            Kanji '{targetCharObj?.char}' is Locked ({targetCharObj?.level || 'N5'})
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '480px', margin: '0 auto 28px', lineHeight: '1.6' }}>
            This {targetCharObj?.level || 'N5'} Kanji character becomes available when you unlock the {targetCharObj?.level || 'N5'} Kanji lesson in your curriculum.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Link to="/learn/kanji" className="btn-primary" style={{ textDecoration: 'none', padding: '10px 22px', borderRadius: '8px' }}>
              Return to Kanji List
            </Link>
            <Link to="/learn" className="btn-secondary" style={{ textDecoration: 'none', padding: '10px 22px', borderRadius: '8px' }}>
              View Curriculum
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!currentQuestion) return null;

  return (
    <div className="page-content practice-page">
      <div className="practice-header">
        <Link
          to={isFromDashboard ? '/dashboard' : `/learn/${script}`}
          className="back-link"
          onClick={handleExitClick}
          aria-label={isFromDashboard ? 'Return to Dashboard' : 'Return to Table'}
        >
          <AiOutlineArrowLeft className="back-icon" />
          <span>{isFromDashboard ? 'Exit to Dashboard' : 'Exit Lesson'}</span>
        </Link>
        <div className="practice-progress">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span>
            {questionIndex + 1} / {questions.length}
          </span>
        </div>
      </div>

      <div className="practice-card">
        {completed ? (
          <div className="lesson-results-container">
            {/* Dashboard Auto-Return Banner */}
            {isFromDashboard && (
              <div className="review-dashboard-banner">
                <div className="banner-text">
                  <div className="banner-icon-box">
                    <AiOutlineDashboard size={22} />
                  </div>
                  <div>
                    <h4>Review Completed from Dashboard!</h4>
                    <p>
                      {isRedirectPaused
                        ? 'Auto-redirect paused. Review your score below.'
                        : `Returning to Dashboard in ${redirectCountdown}s...`}
                    </p>
                  </div>
                </div>
                <div className="banner-actions">
                  <button
                    onClick={() => navigate('/dashboard')}
                    className="btn-return-instant"
                  >
                    Return to Dashboard Now ➔
                  </button>
                  <button
                    onClick={() => setIsRedirectPaused((p) => !p)}
                    className="btn-timer-toggle"
                  >
                    {isRedirectPaused ? 'Resume Timer' : 'Pause Timer'}
                  </button>
                </div>
              </div>
            )}

            {/* Results Header */}
            <div className="results-top-header">
              <div className="results-badge-pill">
                <AiOutlineCheckCircle size={18} />
                <span>Lesson Complete</span>
              </div>
              <h1 className="results-title">
                {labelForScript(script)}: {targetCharObj.char} <span className="results-romaji">({targetCharObj.romaji})</span>
              </h1>
              <p className="results-subtitle">
                You successfully completed all 6 mastery stages for <strong>{targetCharObj.char}</strong>.
              </p>
            </div>

            {/* Big Score Hero Card */}
            <div className="results-score-hero">
              <div className="score-ring-container">
                <div className="score-big-number">{finalScore}%</div>
                <div className="score-tier-tag">
                  {perf.rating && <span className="score-stars">{perf.rating}</span>}
                  <span className="score-grade">{perf.grade}</span>
                  <span className="score-label">{perf.label}</span>
                </div>
              </div>
            </div>

            {/* 3 Summary Metrics */}
            <div className="results-summary-grid">
              <div className="results-summary-box">
                <span className="summary-box-label">Evaluation Score</span>
                <span className="summary-box-val">{finalScore}%</span>
                <span className="summary-box-sub">
                  {hasFinalScore
                    ? `${finalFeedback.score.toFixed(1)}% final handwriting test`
                    : srsCreditStatus === 'skipped-all'
                      ? 'Drawing steps skipped — no SRS credit'
                      : 'Stage score average'}
                </span>
              </div>

              <div className="results-summary-box">
                <span className="summary-box-label">SRS Stage</span>
                <span className={`summary-box-val ${srsData.cls}`}>
                  {srsCreditStatus === 'skipped-all' ? 'Not Recorded' : `${srsData.name} (${srsStageNumber}/8)`}
                </span>
                <span className="summary-box-sub">
                  {srsCreditStatus === 'skipped-all'
                    ? 'Complete at least one graded handwriting step to earn SRS progress.'
                    : srsCreditStatus === 'already-credited'
                      ? 'SRS review already credited for this visit.'
                      : srsData.desc}
                </span>
              </div>

              <div className="results-summary-box">
                <span className="summary-box-label">Curriculum Mastered</span>
                <span className="summary-box-val">
                  {Object.values(stepScores).filter((s) => s > 0).length} / {questions.length} Stages
                </span>
                <span className="summary-box-sub">
                  {srsCreditStatus === 'skipped-all' ? 'Skipped steps score 0%' : 'All completed steps verified'}
                </span>
              </div>
            </div>

            {/* Stage Breakdown List */}
            <div className="results-stages-breakdown">
              <h3>Lesson Stage Performance</h3>
              <div className="stages-breakdown-list">
                {questions.map((q, idx) => {
                  const stepSc = stepScores[idx] !== undefined ? Math.round(stepScores[idx]) : 0;
                  return (
                    <div key={q.step} className="breakdown-step-row">
                      <div className="step-left">
                        <span className="step-num">Step {q.step}</span>
                        <span className="step-name">{q.title.replace(/^Step \d+:\s*/, '')}</span>
                      </div>
                      <div className="step-right">
                        <AiOutlineCheck size={14} className="check-icon" />
                        <span className="step-score-badge">{stepSc}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="results-bottom-actions">
              {isFromDashboard ? (
                <button
                  onClick={() => navigate('/dashboard')}
                  className="action-btn grade-btn action-primary"
                >
                  <AiOutlineDashboard size={18} />
                  <span>Return to Dashboard Now</span>
                </button>
              ) : nextCharObj ? (
                <Link
                  to={`/learn/practice/${script}/${encodeURIComponent(nextCharObj.char)}`}
                  className="action-btn grade-btn action-primary"
                >
                  <span>Next: Study '{nextCharObj.char}' ({nextCharObj.romaji})</span>
                  <AiOutlineRight size={16} />
                </Link>
              ) : null}

              <button
                onClick={handleRestart}
                className="action-btn clear-btn"
              >
                <AiOutlineReload size={16} />
                <span>Practice '{targetCharObj.char}' Again</span>
              </button>

              {!isFromDashboard && (
                <Link
                  to={`/learn/${script}`}
                  className="action-btn clear-btn"
                >
                  Back to {labelForScript(script)} Table
                </Link>
              )}

              {isFromDashboard && nextCharObj && (
                <Link
                  to={`/learn/practice/${script}/${encodeURIComponent(nextCharObj.char)}?from=dashboard`}
                  state={{ from: 'dashboard' }}
                  className="action-btn clear-btn"
                >
                  <span>Study '{nextCharObj.char}'</span>
                  <AiOutlineRight size={14} />
                </Link>
              )}
            </div>
          </div>
        ) : (
          <>
            {(() => {
              const shouldMaskTargetChar =
                (currentQuestion.type === 'choice' && !choiceFeedback?.isCorrect) ||
                currentQuestion.type === 'prompt';
              return (
                <>
                  {/* Character Title & Pronunciation Header */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                    <h1 style={{ margin: 0, fontSize: '2.2rem' }}>
                      {labelForScript(script)}: {shouldMaskTargetChar ? '?' : targetCharObj.char}
                    </h1>
                    <button
                      type="button"
                      className="practice-char-sound-btn"
                      onClick={() =>
                        speakJapanese(
                          targetCharObj.kunyomi?.split(',')[0] ||
                            targetCharObj.char
                        )
                      }
                      title={shouldMaskTargetChar ? 'Pronounce target character' : `Pronounce ${targetCharObj.char}`}
                      aria-label={shouldMaskTargetChar ? 'Pronounce target character' : `Pronounce ${targetCharObj.char}`}
                    >
                      <AiOutlineSound size={22} />
                    </button>
                  </div>

                  <p className="practice-target">
                    Reading / Meaning: <strong>{targetCharObj.romaji}</strong>
                    {!shouldMaskTargetChar && targetCharObj.strokes && ` • ${targetCharObj.strokes} strokes`}
                    {targetCharObj.onyomi && ` • 音: ${targetCharObj.onyomi}`}
                  </p>
                </>
              );
            })()}

            <h2 style={{ fontSize: '1.15rem', color: 'var(--text-secondary, #374151)', margin: '0.6rem 0 1.2rem' }}>
              {currentQuestion.prompt}
            </h2>

            {currentQuestion.type === 'mnemonic-intro' ? (
              <div className="mnemonic-intro-wrapper">
                <div className="mnemonic-hero-card">
                  <div className="mnemonic-big-char">{targetCharObj.char}</div>
                  <div className="mnemonic-char-meta">
                    <div className="mnemonic-char-title-row">
                      <span className="mnemonic-char-reading">{targetCharObj.romaji}</span>
                      <button
                        type="button"
                        className="mnemonic-sound-btn"
                        onClick={() => speakJapanese(targetCharObj.kunyomi?.split(',')[0] || targetCharObj.char)}
                        title={`Pronounce ${targetCharObj.char}`}
                      >
                        <AiOutlineSound size={20} />
                      </button>
                    </div>
                    <div className="mnemonic-meta-badges">
                      {targetCharObj.strokes && <span className="meta-badge">{targetCharObj.strokes} strokes</span>}
                      <span className="meta-badge">{labelForScript(script)}</span>
                      {targetCharObj.onyomi && <span className="meta-badge">音: {targetCharObj.onyomi}</span>}
                    </div>
                  </div>
                </div>

                {getStrokeDataForChar(targetCharObj.char) && (
                  <div style={{ width: '100%', margin: '4px 0 12px' }}>
                    <StrokeOrderPlayer char={targetCharObj.char} size={180} autoPlay={true} />
                  </div>
                )}

                {currentQuestion.pedData?.mnemonic && (
                  <div className="mnemonic-story-box">
                    <div className="mnemonic-box-header">
                      <AiOutlineBulb size={20} />
                      <span>Visual Mnemonic Story</span>
                    </div>
                    <p className="mnemonic-story-text">{currentQuestion.pedData.mnemonic}</p>
                  </div>
                )}

                {currentQuestion.pedData?.directions && currentQuestion.pedData.directions.length > 0 && (
                  <div className="stroke-directions-box">
                    <div className="mnemonic-box-header">
                      <AiOutlineCompass size={20} />
                      <span>Stroke Order & Direction Guidance</span>
                    </div>
                    <div className="directions-list">
                      {currentQuestion.pedData.directions.map((dir, i) => (
                        <div key={i} className="direction-item">
                          <span className="direction-num">{i + 1}</span>
                          <span>{dir.replace(/^\d+\.\s*/, '')}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
                  <button
                    type="button"
                    className="btn-practice-primary"
                    onClick={() => {
                      setStepScores((prev) => ({ ...prev, [questionIndex]: 100 }));
                      nextQuestion();
                    }}
                  >
                    <span>I'm Ready to Trace</span>
                    <AiOutlineRight size={16} />
                  </button>
                </div>
              </div>
            ) : currentQuestion.type === 'vocabulary-usecase' ? (
              <div className="mnemonic-intro-wrapper">
                <div className="stroke-directions-box">
                  <div className="mnemonic-box-header">
                    <AiOutlineBook size={20} />
                    <span>Real-World Japanese Words with '{targetCharObj.char}'</span>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', margin: '4px 0 14px' }}>
                    Listen and explore how this character appears in everyday spoken Japanese:
                  </p>
                  <div className="vocab-showcase-grid">
                    {(currentQuestion.useCases || []).map((v, i) => (
                      <div key={i} className="vocab-card">
                        <div>
                          <div className="vocab-word-jp">{v.word}</div>
                          <div className="vocab-reading">{v.reading}</div>
                          <div className="vocab-meaning">{v.meaning}</div>
                        </div>
                        <button
                          type="button"
                          className="vocab-audio-btn"
                          onClick={() => speakJapanese(v.word)}
                          title={`Pronounce ${v.word}`}
                        >
                          <AiOutlineSound size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
                  <button
                    type="button"
                    className="btn-practice-primary"
                    onClick={() => {
                      setStepScores((prev) => ({ ...prev, [questionIndex]: 100 }));
                      nextQuestion();
                    }}
                  >
                    <span>Mastered Vocabulary ➔ Continue to Freehand Draw</span>
                    <AiOutlineRight size={16} />
                  </button>
                </div>
              </div>
            ) : currentQuestion.type === 'choice' ? (
              <div style={{ width: '100%', maxWidth: '360px', margin: '0 auto' }}>
                <div className="choice-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  {currentQuestion.options.map((opt) => (
                    <button
                      type="button"
                      key={opt.char}
                      className={`choice-option ${selectedOption === opt.char ? 'selected' : ''}`}
                      onClick={() => handleChoiceSelect(opt)}
                      disabled={isStepTransitioning}
                      style={{
                        padding: '1.2rem 0.5rem',
                        borderRadius: '10px',
                        border: '2px solid var(--border-color, #e5e7eb)',
                        background: selectedOption === opt.char ? 'var(--choice-active-bg, #eff6ff)' : 'var(--bg-card, white)',
                        cursor: isStepTransitioning ? 'default' : 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <span className="choice-char" style={{ fontSize: '2.4rem', fontWeight: 'bold', color: 'var(--text-primary, #1f2937)' }}>{opt.char}</span>
                      {choiceFeedback?.isCorrect && (
                        <span className="choice-romaji" style={{ fontSize: '0.85rem', color: 'var(--text-muted, #6b7280)' }}>{opt.romaji}</span>
                      )}
                    </button>
                  ))}
                </div>

                {choiceFeedback && (
                  <div
                    className={`choice-feedback-banner ${choiceFeedback.isCorrect ? 'is-correct' : 'is-incorrect'}`}
                  >
                    {choiceFeedback.text}
                  </div>
                )}

                <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                  <button
                    type="button"
                    onClick={handleSkip}
                    disabled={isStepTransitioning}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted, #6b7280)',
                      textDecoration: 'underline',
                      cursor: isStepTransitioning ? 'not-allowed' : 'pointer',
                      opacity: isStepTransitioning ? 0.5 : 1,
                      fontSize: '0.85rem',
                    }}
                  >
                    Skip Question
                  </button>
                </div>
              </div>
            ) : (
              <div>
                {/* Collapsible Mnemonic & Stroke Hints Accordion */}
                <div className="mnemonic-hint-drawer">
                  <button
                    type="button"
                    className="mnemonic-hint-toggle"
                    onClick={() => setShowHint(!showHint)}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <AiOutlineBulb size={16} style={{ color: 'var(--brand-primary, #ea580c)' }} />
                      <span>{showHint ? 'Hide Mnemonic & Stroke Hints' : 'Need help? View Mnemonic Story & Stroke Order'}</span>
                    </span>
                    {showHint ? <AiOutlineUp size={14} /> : <AiOutlineDown size={14} />}
                  </button>
                  {showHint && currentQuestion.pedData && (
                    <div className="mnemonic-hint-content">
                      <p style={{ margin: '0 0 8px', fontWeight: 600, color: 'var(--brand-primary, #ea580c)' }}>
                        Mnemonic Story:{' '}
                        <span style={{ fontWeight: 400, color: 'inherit' }}>
                          {currentQuestion.pedData.mnemonic}
                        </span>
                      </p>
                      {currentQuestion.pedData.directions && (
                        <div style={{ fontSize: '0.88rem' }}>
                          <strong>Stroke Directions:</strong>
                          <ul style={{ margin: '6px 0 0', paddingLeft: '1.2rem' }}>
                            {currentQuestion.pedData.directions.map((d, i) => (
                              <li key={i}>{d}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <DrawingCanvas
                  key={`${currentQuestion.target}-${questionIndex}`}
                  targetChar={currentQuestion.target}
                  overlayChar={currentQuestion.showWatermark ? currentQuestion.target : null}
                  expectedStrokes={currentQuestion.type === 'prompt' ? null : targetCharObj.strokes}
                  script={script}
                  onGradeComplete={handleGradeComplete}
                  autoRecordSRS={false}
                  disabled={isStepTransitioning}
                />

                <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                  <button
                    type="button"
                    onClick={handleSkip}
                    disabled={isStepTransitioning}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted, #6b7280)',
                      textDecoration: 'underline',
                      cursor: isStepTransitioning ? 'not-allowed' : 'pointer',
                      opacity: isStepTransitioning ? 0.5 : 1,
                      fontSize: '0.85rem',
                    }}
                  >
                    Skip to next step
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Exit Practice Confirmation Modal */}
      <ConfirmModal
        isOpen={showExitConfirm}
        title="Exit Character Practice?"
        message={`You are on step ${questionIndex + 1} of ${questions.length}. Your progress for this practice session will be lost.`}
        confirmText="Exit Practice"
        cancelText="Keep Practicing"
        variant="warning"
        onConfirm={handleConfirmExit}
        onCancel={() => setShowExitConfirm(false)}
      />
    </div>
  );
}
