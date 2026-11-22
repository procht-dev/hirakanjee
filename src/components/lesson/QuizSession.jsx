import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AiOutlineArrowRight,
  AiOutlineSound,
  AiOutlineCheck,
  AiOutlineClose,
  AiOutlineBook,
  AiOutlineCheckCircle,
  AiOutlineThunderbolt,
  AiOutlineSetting,
} from 'react-icons/ai';
import { speakJapanese } from '../../utils/audio';
import { sfx } from '../../utils/sfx';
import { recordMistake } from '../../utils/mistakeBank';
import {
  prepareQuizQuestions,
  getWordBankCorrectAnswer,
  resolveQuestionAudioText,
  extractOptionDisplay,
} from '../../utils/quizPrep';
import ConfirmModal from '../ConfirmModal';
import AiQuizCoachModal from './AiQuizCoachModal';
import QuizNotesModal from './quiz/QuizNotesModal';
import QuizSettingsModal from './quiz/QuizSettingsModal';
import QuizSummaryView from './quiz/QuizSummaryView';
import './QuizSession.css';

const KANA_ROMAJI_MAP = {
  きゃ: 'kya', きゅ: 'kyu', きょ: 'kyo', しゃ: 'sha', しゅ: 'shu', しょ: 'sho',
  ちゃ: 'cha', ちゅ: 'chu', ちょ: 'cho', にゃ: 'nya', にゅ: 'nyu', にょ: 'nyo',
  ひゃ: 'hya', ひゅ: 'hyu', ひょ: 'hyo', みゃ: 'mya', みゅ: 'myu', みょ: 'myo',
  りゃ: 'rya', りゅ: 'ryu', りょ: 'ryo', ぎゃ: 'gya', ぎゅ: 'gyu', ぎょ: 'gyo',
  じゃ: 'ja', じゅ: 'ju', じょ: 'jo', びゃ: 'bya', びゅ: 'byu', びょ: 'byo',
  ぴゃ: 'pya', ぴゅ: 'pyu', ぴょ: 'pyo',
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
  か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
  は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo',
  や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro',
  わ: 'wa', を: 'o', ん: 'n',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
  ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
  ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po',
};

function kanaToRomaji(str) {
  if (!str || typeof str !== 'string') return '';
  const particleMap = {
    は: 'wa', が: 'ga', を: 'o', に: 'ni', で: 'de', へ: 'e', と: 'to',
    の: 'no', から: 'kara', まで: 'made', までに: 'made ni', か: 'ka',
    です: 'desu', でした: 'deshita', じゃありません: 'ja arimasen',
    じゃありませんでした: 'ja arimasen deshita',
  };
  if (particleMap[str.trim()]) return particleMap[str.trim()];

  // Convert katakana to hiragana first
  const hira = str.replace(/[\u30a1-\u30f6]/g, (m) =>
    String.fromCharCode(m.charCodeAt(0) - 0x60)
  );
  let res = '';
  for (let i = 0; i < hira.length; i++) {
    const two = hira.slice(i, i + 2);
    if (KANA_ROMAJI_MAP[two]) {
      res += KANA_ROMAJI_MAP[two];
      i++;
      continue;
    }
    if (hira[i] === 'っ' && i + 1 < hira.length) {
      const nextRom = KANA_ROMAJI_MAP[hira.slice(i + 1, i + 3)] || KANA_ROMAJI_MAP[hira[i + 1]] || '';
      if (nextRom) res += nextRom[0];
      continue;
    }
    res += KANA_ROMAJI_MAP[hira[i]] || hira[i];
  }
  return res;
}

function maskRomajiAnswer(romText, question) {
  if (!romText || typeof romText !== 'string') return '';
  if (/___|\[\s*\?\s*\]/.test(romText)) return romText;

  const ansOpt =
    question.blankWord ||
    (question.options && question.correctAnswer !== undefined
      ? question.options[question.correctAnswer]
      : null);
  const romOpt =
    question.romajiOptions && question.correctAnswer !== undefined
      ? question.romajiOptions[question.correctAnswer]
      : null;

  const candidates = [
    romOpt,
    ansOpt ? kanaToRomaji(ansOpt) : null,
    ansOpt,
  ].filter((c) => c && typeof c === 'string' && c.trim().length > 0);

  let masked = romText;
  for (const cand of candidates) {
    const clean = cand.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${clean}\\b`, 'i');
    if (regex.test(masked)) {
      masked = masked.replace(regex, '___');
      break;
    }
  }
  return masked;
}

function isReadingOrKanjiQuestion(question) {
  if (!question) return false;
  if (question.kanjiChar) return true;
  const p = `${question.prompt || ''} ${question.question || ''} ${question.categoryLabel || ''}`.toLowerCase();
  return (
    p.includes('pronunciation') ||
    p.includes('reading') ||
    p.includes('romaji') ||
    p.includes('漢字で') ||
    p.includes('ひらがなで')
  );
}

export default function QuizSession({
  currentLesson,
  questions = [],
  quizMode = 'practice', // 'learning' | 'practice' | 'skip' | 'chain'
  chainTitle = '',
  chainId = null,
  isUpperLevel = false,
  levelCode = 'N5',
  nextUnlockedLevel = 'N4',
  nextLesson = null,
  normalizedSections = [],
  shouldShowRomaji = false,
  localShowRomaji = false,
  toggleRomaji,
  isGeneratingQuiz = false,
  onExit,
  onComplete,
  onRecordKanjiReview,
  onLearnAgain,
  onStartPractice,
  onStartLearning,
  onStartSkipExam,
  onStartChain,
  onReviewGuide,
  onNextLesson,
}) {
  const navigate = useNavigate();

  const [sessionNonce, setSessionNonce] = useState(0);
  const audioTimerRef = useRef(null);
  const completedTriggeredRef = useRef(false);

  const preparedQuestions = useMemo(
    () => prepareQuizQuestions(questions),
    [questions, chainId, quizMode, sessionNonce]
  );

  // Internal Question Queue & Progress States
  const [activeQueue, setActiveQueue] = useState(() => preparedQuestions.map((_, i) => i));
  const [queueIdx, setQueueIdx] = useState(0);
  const [mistakeQueue, setMistakeQueue] = useState([]);
  const [firstPassMistakes, setFirstPassMistakes] = useState([]);
  const [isReviewPhase, setIsReviewPhase] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  // Reset internal states whenever questions or chainId changes
  useEffect(() => {
    completedTriggeredRef.current = false;
    setActiveQueue(preparedQuestions.map((_, i) => i));
    setQueueIdx(0);
    setMistakeQueue([]);
    setFirstPassMistakes([]);
    setIsReviewPhase(false);
    setIsFinished(false);
    setSelectedOption(null);
    setSelectedChips([]);
    setCheckStatus('idle');
  }, [preparedQuestions]);

  useEffect(() => {
    return () => {
      if (audioTimerRef.current) clearTimeout(audioTimerRef.current);
    };
  }, []);

  const currentChainIndex = useMemo(() => {
    if (!currentLesson?.quizChains || !chainId) return -1;
    return currentLesson.quizChains.findIndex((c) => c.id === chainId);
  }, [currentLesson?.quizChains, chainId]);

  const currentChain = useMemo(() => {
    if (currentChainIndex === -1 || !currentLesson?.quizChains) return null;
    return currentLesson.quizChains[currentChainIndex];
  }, [currentLesson?.quizChains, currentChainIndex]);

  const nextChain = useMemo(() => {
    if (currentChainIndex === -1 || !currentLesson?.quizChains) return null;
    if (currentChainIndex < currentLesson.quizChains.length - 1) {
      return currentLesson.quizChains[currentChainIndex + 1];
    }
    return null;
  }, [currentLesson?.quizChains, currentChainIndex]);

  // User input states
  const [selectedOption, setSelectedOption] = useState(null);
  const [selectedChips, setSelectedChips] = useState([]);
  const [checkStatus, setCheckStatus] = useState('idle'); // 'idle' | 'correct' | 'incorrect'
  const [audioPlaying, setAudioPlaying] = useState(false);

  // Modals
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [showQuizSettingsModal, setShowQuizSettingsModal] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showAiCoach, setShowAiCoach] = useState(false);

  const isSkipMode = quizMode === 'skip';
  const isExam = Boolean(
    currentLesson?.isExam ||
    currentLesson?.id?.includes('exam') ||
    currentLesson?.id === 'n5-level-exam' ||
    currentLesson?.id === 'n4-level-exam' ||
    currentLesson?.id === 'n3-level-exam'
  );

  // Hide navigation sidebar when actively in a quiz
  useEffect(() => {
    if (!isFinished) {
      document.body.classList.add('in-quiz-mode');
    } else {
      document.body.classList.remove('in-quiz-mode');
    }
    return () => {
      document.body.classList.remove('in-quiz-mode');
    };
  }, [isFinished]);

  const currentQuestionIdx = activeQueue[queueIdx] !== undefined ? activeQueue[queueIdx] : 0;
  const currentQuestion = preparedQuestions[currentQuestionIdx] || preparedQuestions[0];

  // Auto-play audio once if question is audio-listening
  useEffect(() => {
    if (currentQuestion?.type === 'audio-listening' && checkStatus === 'idle') {
      const audioText = resolveQuestionAudioText(currentQuestion);
      if (!audioText) return;
      const timer = setTimeout(() => {
        speakJapanese(audioText);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [currentQuestion, queueIdx, isReviewPhase, checkStatus]);

  const handlePlayPromptAudio = (text) => {
    if (!text) return;
    setAudioPlaying(true);
    speakJapanese(text);
    if (audioTimerRef.current) clearTimeout(audioTimerRef.current);
    audioTimerRef.current = setTimeout(() => setAudioPlaying(false), 1200);
  };

  const handleAddChip = (chipIndex) => {
    if (checkStatus !== 'idle') return;
    if (selectedChips.includes(chipIndex)) return;
    const chipText = currentQuestion?.chips?.[chipIndex];
    if (chipText) {
      speakJapanese(chipText);
    }
    sfx.playTileClick();
    setSelectedChips((prev) => [...prev, chipIndex]);
  };

  const handleRemoveChip = (chipIndex) => {
    if (checkStatus !== 'idle') return;
    sfx.playTileClick();
    setSelectedChips((prev) => prev.filter((i) => i !== chipIndex));
  };

  const isInputProvided = () => {
    if (!currentQuestion) return false;
    if (currentQuestion.type === 'word-bank') {
      return selectedChips.length > 0;
    }
    return selectedOption !== null;
  };

  const handleCheck = () => {
    if (checkStatus !== 'idle') return;

    let isCorrect = false;

    if (currentQuestion.type === 'word-bank') {
      const userOrder = selectedChips.map((i) => currentQuestion.chips[i]);
      const { normalized: correctJoined } = getWordBankCorrectAnswer(currentQuestion);
      const userJoined = userOrder.join('').replace(/\s+/g, '');
      isCorrect = Boolean(correctJoined) && userJoined === correctJoined;
    } else {
      isCorrect = selectedOption === currentQuestion.correctAnswer;
    }

    if (isCorrect) {
      sfx.playCorrect();
      setCheckStatus('correct');
    } else {
      sfx.playIncorrect();
      setCheckStatus('incorrect');

      if (!isReviewPhase && !firstPassMistakes.includes(currentQuestionIdx)) {
        setFirstPassMistakes((prev) => [...prev, currentQuestionIdx]);
      }
      if (!mistakeQueue.includes(currentQuestionIdx)) {
        setMistakeQueue((prev) => [...prev, currentQuestionIdx]);
      }

      try {
        const wordBankCorrect =
          currentQuestion.type === 'word-bank'
            ? getWordBankCorrectAnswer(currentQuestion).display
            : null;
        recordMistake({
          id: currentQuestion.id || undefined,
          type: currentQuestion.type || 'grammar',
          prompt: currentQuestion.prompt || currentQuestion.question,
          question: currentQuestion.question,
          options: currentQuestion.options,
          correctAnswer:
            currentQuestion.options?.[currentQuestion.correctAnswer] ||
            wordBankCorrect ||
            currentQuestion.answer ||
            'Correct',
          explanation: currentQuestion.explanation,
          lessonId: currentLesson?.id,
        });
      } catch (e) {}
    }

    if (currentQuestion?.kanjiChar && onRecordKanjiReview) {
      onRecordKanjiReview(currentQuestion.kanjiChar, isCorrect);
    }
  };

  const handleContinue = () => {
    if (queueIdx < activeQueue.length - 1) {
      setQueueIdx((prev) => prev + 1);
      setSelectedOption(null);
      setSelectedChips([]);
      setCheckStatus('idle');
    } else {
      // Reached the end of activeQueue
      if (mistakeQueue.length > 0) {
        setIsReviewPhase(true);
        setActiveQueue([...mistakeQueue]);
        setMistakeQueue([]);
        setQueueIdx(0);
        setSelectedOption(null);
        setSelectedChips([]);
        setCheckStatus('idle');
      } else {
        if (completedTriggeredRef.current) return;
        completedTriggeredRef.current = true;
        setIsFinished(true);
        try {
          sfx.playVictory();
        } catch (e) {}

        const initialTotal = preparedQuestions.length;
        const initialCorrect = initialTotal - firstPassMistakes.length;
        const totalScore =
          initialTotal > 0 ? Math.max(0, Math.round((initialCorrect / initialTotal) * 100)) : 0;

        if (onComplete && initialTotal > 0) {
          onComplete({ totalScore, quizMode, initialTotal, firstPassMistakes, chainId });
        }
      }
    }
  };

  const handleSkipQuestion = () => {
    if (checkStatus !== 'idle') return;

    const updatedMistakes = !mistakeQueue.includes(currentQuestionIdx)
      ? [...mistakeQueue, currentQuestionIdx]
      : mistakeQueue;

    if (!isReviewPhase && !firstPassMistakes.includes(currentQuestionIdx)) {
      setFirstPassMistakes((prev) => [...prev, currentQuestionIdx]);
    }
    setMistakeQueue(updatedMistakes);

    sfx.playTileClick();

    if (queueIdx < activeQueue.length - 1) {
      setQueueIdx((prev) => prev + 1);
      setSelectedOption(null);
      setSelectedChips([]);
      setCheckStatus('idle');
    } else {
      setIsReviewPhase(true);
      setActiveQueue([...updatedMistakes]);
      setMistakeQueue([]);
      setQueueIdx(0);
      setSelectedOption(null);
      setSelectedChips([]);
      setCheckStatus('idle');
    }
  };

  const totalQuestionsToMaster = preparedQuestions.length;
  const remainingInPhase = Math.max(
    0,
    activeQueue.length - queueIdx - (checkStatus !== 'idle' ? 1 : 0)
  );
  const masteredCount =
    totalQuestionsToMaster === 0
      ? 0
      : isReviewPhase
        ? Math.max(
            0,
            Math.min(
              totalQuestionsToMaster,
              totalQuestionsToMaster - (remainingInPhase + mistakeQueue.length)
            )
          )
        : Math.max(0, queueIdx - firstPassMistakes.length + (checkStatus === 'correct' ? 1 : 0));
  const progressPercent =
    totalQuestionsToMaster > 0
      ? Math.min(100, Math.round((masteredCount / totalQuestionsToMaster) * 100))
      : 0;

  if (preparedQuestions.length === 0) {
    return (
      <div className="practice-session-container">
        <div className="practice-victory-card">
          <h2>No Questions Available</h2>
          <p className="practice-victory-sub">
            This session does not have any playable questions yet. Return to the lesson guide to try another mode.
          </p>
          <div className="victory-actions">
            <button type="button" className="practice-btn-primary" onClick={onExit}>
              Return to Lesson Guide
            </button>
          </div>
        </div>
      </div>
    );
  }

  // VICTORY SCREEN
  if (isFinished) {
    return (
      <QuizSummaryView
        questions={preparedQuestions}
        firstPassMistakes={firstPassMistakes}
        quizMode={quizMode}
        chainTitle={chainTitle}
        currentLesson={currentLesson}
        levelCode={levelCode}
        nextUnlockedLevel={nextUnlockedLevel}
        nextChain={nextChain}
        nextLesson={nextLesson}
        currentChain={currentChain}
        isUpperLevel={isUpperLevel}
        onStartChain={onStartChain}
        onNextLesson={onNextLesson}
        onRetake={() => {
          if (currentChain && onStartChain) {
            onStartChain(currentChain);
          } else {
            setSessionNonce((prev) => prev + 1);
          }
        }}
        onReviewGuide={onReviewGuide}
        onExit={onExit}
        onStartSkipExam={onStartSkipExam}
        onStartPractice={onStartPractice}
        onStartLearning={onStartLearning}
        onLearnAgain={onLearnAgain}
        isGeneratingQuiz={isGeneratingQuiz}
        navigate={navigate}
      />
    );
  }

  const renderChoiceOptions = ({ allowInlineRomaji = true } = {}) => (
    <div className="exercise-options-grid">
      {currentQuestion.options?.map((opt, optIdx) => {
        let btnClass = 'exercise-option-btn';

        if (checkStatus === 'idle') {
          if (selectedOption === optIdx) btnClass += ' selected';
        } else if (checkStatus === 'correct') {
          if (selectedOption === optIdx) btnClass += ' correct-choice';
        } else if (checkStatus === 'incorrect') {
          if (selectedOption === optIdx) btnClass += ' incorrect-choice';
          if (optIdx === currentQuestion.correctAnswer) btnClass += ' reveal-correct';
        }

        const { mainText, romajiText } = allowInlineRomaji
          ? extractOptionDisplay(opt, currentQuestion.romajiOptions?.[optIdx])
          : { mainText: opt, romajiText: null };

        return (
          <button
            key={optIdx}
            type="button"
            className={btnClass}
            onClick={() => {
              if (checkStatus === 'idle') {
                sfx.playTileClick();
                setSelectedOption(optIdx);
              }
            }}
            disabled={checkStatus !== 'idle'}
          >
            <span className="opt-marker">{String.fromCharCode(65 + optIdx)}</span>
            <div className="opt-content">
              <span className="opt-label">{mainText}</span>
              {shouldShowRomaji &&
                romajiText &&
                !(isReadingOrKanjiQuestion(currentQuestion) && checkStatus === 'idle') && (
                  <span className="opt-romaji">{romajiText}</span>
                )}
            </div>
            {checkStatus !== 'idle' && optIdx === currentQuestion.correctAnswer && (
              <AiOutlineCheck className="opt-status-icon correct" size={18} />
            )}
            {checkStatus === 'incorrect' && selectedOption === optIdx && (
              <AiOutlineClose className="opt-status-icon incorrect" size={18} />
            )}
          </button>
        );
      })}
    </div>
  );

  // ACTIVE QUIZ INTERFACE
  return (
    <div className="practice-session-container">
      {/* Top Header Bar */}
      <div className="practice-top-bar">
        <button
          type="button"
          className="practice-exit-btn"
          onClick={() => setShowExitConfirm(true)}
          title="Exit practice session"
          aria-label="Exit practice session"
        >
          <AiOutlineClose size={20} />
        </button>

        <span className={`quiz-mode-pill ${isExam ? 'exam' : quizMode}`}>
          {quizMode === 'learning'
            ? 'Guided Learning Quiz'
            : quizMode === 'skip'
              ? 'Skip Test'
              : isExam
                ? `JLPT ${levelCode} Certification Exam`
                : quizMode === 'chain'
                  ? (chainTitle || 'Quiz Chain')
                  : 'Practice Session'}
        </span>

        <div className="practice-progress-track">
          <div
            className={`practice-progress-fill ${isReviewPhase ? 'review-fill' : ''}`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="practice-top-meta">
          <button
            className="practice-settings-btn"
            onClick={() => setShowQuizSettingsModal(true)}
            title="Quiz Settings"
          >
            <AiOutlineSetting size={16} />
            <span>Settings</span>
          </button>

          {!(isSkipMode || isExam) && (
            <button
              className="practice-notes-btn"
              onClick={() => setShowNotesModal(true)}
              title="Peek at Lesson Notes & Formulas"
            >
              <AiOutlineBook size={16} />
              <span>Formulas & Notes</span>
            </button>
          )}

          {isReviewPhase ? (
            <span className="review-phase-badge">Review Mode</span>
          ) : (
            <span className="practice-stepper-count">
              {queueIdx + 1} / {totalQuestionsToMaster}
            </span>
          )}
        </div>
      </div>

      {/* Review Phase Notification Banner */}
      {isReviewPhase && (
        <div className="review-notice-banner">
          <span>Reviewing Mistakes: Let's master the questions you missed earlier!</span>
        </div>
      )}

      {/* Question Body */}
      {currentQuestion && (
        <div className="practice-question-container">
          <div className="practice-q-type-badge">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              {currentQuestion.categoryLabel && (
                <span className="learning-stage-pill">{currentQuestion.categoryLabel.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, '')}</span>
              )}
              <span className="q-type-name">
                {currentQuestion.type === 'word-bank' && 'SENTENCE BUILDER'}
                {currentQuestion.type === 'fill-blank' && 'FILL IN THE BLANK'}
                {currentQuestion.type === 'audio-listening' && 'LISTENING COMPREHENSION'}
                {currentQuestion.type === 'error-hunt' && 'SPOT THE GRAMMAR ERROR'}
                {currentQuestion.type === 'multiple-choice' &&
                  (currentQuestion.kanjiChar ? `KANJI READING (${currentQuestion.kanjiChar})` : 'MULTIPLE CHOICE')}
              </span>
            </div>
          </div>

          <div className="practice-prompt-row">
            <h2 className="practice-prompt-text">{currentQuestion.prompt || currentQuestion.question}</h2>
            {currentQuestion.audioText && currentQuestion.type !== 'audio-listening' && (
              <button
                type="button"
                className={`practice-audio-trigger ${audioPlaying ? 'active' : ''}`}
                onClick={() => handlePlayPromptAudio(currentQuestion.audioText)}
                title="Listen to sentence"
                aria-label="Listen to sentence"
              >
                <AiOutlineSound size={22} />
              </button>
            )}
          </div>
          {currentQuestion.prompt &&
            currentQuestion.question &&
            currentQuestion.question.trim() !== currentQuestion.prompt.trim() &&
            (!currentQuestion.sentence ||
              currentQuestion.question.trim() !== currentQuestion.sentence.trim()) && (
              <p className="practice-question-subprompt">{currentQuestion.question}</p>
            )}
          {shouldShowRomaji &&
            currentQuestion.romaji &&
            currentQuestion.type !== 'fill-blank' &&
            !(currentQuestion.type === 'word-bank' && checkStatus === 'idle') &&
            !(isReadingOrKanjiQuestion(currentQuestion) && checkStatus === 'idle') && (
              <div className="romaji-subtext practice-prompt-romaji" style={{ marginBottom: '14px' }}>
                {checkStatus === 'idle'
                  ? maskRomajiAnswer(currentQuestion.romaji, currentQuestion)
                  : currentQuestion.romaji}
              </div>
            )}

          {/* 1. WORD BANK / SENTENCE BUILDER */}
          {currentQuestion.type === 'word-bank' && (
            <div className="word-builder-layout">
              <div className="sentence-construction-box">
                {selectedChips.length === 0 ? (
                  <span className="construction-placeholder">Tap the words below to build sentence</span>
                ) : (
                  <div className="construction-chips">
                    {selectedChips.map((chipIdx) => (
                      <button
                        key={chipIdx}
                        type="button"
                        className="placed-chip"
                        onClick={() => handleRemoveChip(chipIdx)}
                        disabled={checkStatus !== 'idle'}
                        title="Click to return to tray"
                      >
                        {currentQuestion.chips[chipIdx]}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="builder-separator-line">
                <span>Word Bank</span>
              </div>

              <div className="chip-bank-tray">
                {currentQuestion.chips?.map((chipText, chipIdx) => {
                  const isUsed = selectedChips.includes(chipIdx);
                  return (
                    <button
                      key={chipIdx}
                      type="button"
                      className={`word-chip ${isUsed ? 'used' : ''}`}
                      onClick={() => handleAddChip(chipIdx)}
                      disabled={isUsed || checkStatus !== 'idle'}
                    >
                      {chipText}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. FILL IN THE BLANK */}
          {currentQuestion.type === 'fill-blank' && (
            <div className="fill-blank-layout">
              {currentQuestion.sentence && (
                <div className="sentence-card">
                  {(() => {
                    const parts = currentQuestion.sentence.split(/___|\[\s*\?\s*\]/g);
                    const currentAnswerText = selectedOption !== null ? currentQuestion.options[selectedOption] : null;
                    return (
                      <>
                        {parts[0]}
                        <span className={`blank-slot ${selectedOption !== null ? 'filled' : ''}`}>
                          {currentAnswerText || '___'}
                        </span>
                        {parts.slice(1).join('')}
                      </>
                    );
                  })()}
                </div>
              )}

              {shouldShowRomaji && currentQuestion.romaji && (
                <div className="romaji-subtext" style={{ marginBottom: '12px' }}>
                  {(() => {
                    const romText = maskRomajiAnswer(currentQuestion.romaji, currentQuestion);
                    const parts = romText.split(/___|\[\s*\?\s*\]/g);
                    const selectedText = selectedOption !== null
                      ? (currentQuestion.romajiOptions?.[selectedOption] ||
                          kanaToRomaji(currentQuestion.options?.[selectedOption] || '') ||
                          currentQuestion.options?.[selectedOption] ||
                          '___')
                      : '___';

                    if (parts.length > 1) {
                      return (
                        <>
                          {parts[0]}
                          <span className={`blank-slot ${selectedOption !== null ? 'filled' : ''}`} style={{ display: 'inline', fontWeight: 700 }}>
                            {selectedText}
                          </span>
                          {parts.slice(1).join('')}
                        </>
                      );
                    }
                    return <span>{romText}</span>;
                  })()}
                </div>
              )}

              {renderChoiceOptions({ allowInlineRomaji: true })}
            </div>
          )}

          {/* 3. AUDIO LISTENING COMPREHENSION */}
          {currentQuestion.type === 'audio-listening' && (
            <div className="audio-challenge-layout">
              <div className="audio-card-center">
                <button
                  type="button"
                  className={`big-audio-replay-btn ${audioPlaying ? 'active' : ''}`}
                  onClick={() => handlePlayPromptAudio(resolveQuestionAudioText(currentQuestion))}
                >
                  <div className="audio-block-icon">
                    <AiOutlineSound size={26} />
                  </div>
                  <div className="audio-block-text">
                    <span className="audio-primary-label">Tap to Listen</span>
                    <span className="audio-secondary-label">Play sentence audio</span>
                  </div>
                </button>
              </div>

              {renderChoiceOptions({ allowInlineRomaji: false })}
            </div>
          )}

          {/* 4. ERROR HUNT & MULTIPLE CHOICE / KANJI READING */}
          {(currentQuestion.type === 'error-hunt' || currentQuestion.type === 'multiple-choice') && (
            <div className="choice-challenge-layout">
              {renderChoiceOptions({ allowInlineRomaji: true })}
            </div>
          )}
        </div>
      )}

      {/* BOTTOM ACTION DRAWER */}
      <div className={`exercise-bottom-bar ${checkStatus}`}>
        <div className="exercise-bottom-content">
          {checkStatus === 'idle' && (
            <div className="exercise-idle-feedback">
              <span className="exercise-idle-hint">Select or arrange your answer above</span>
              <div className="exercise-idle-actions">
                <button
                  type="button"
                  className="exercise-action-btn skip"
                  onClick={handleSkipQuestion}
                  title="Skip question (will be reviewed at the end of the session)"
                >
                  Skip
                </button>
                <button
                  type="button"
                  className="exercise-action-btn check"
                  onClick={handleCheck}
                  disabled={!isInputProvided()}
                >
                  Check Answer
                </button>
              </div>
            </div>
          )}

          {checkStatus === 'correct' && (
            <div className="exercise-feedback-container correct">
              <div className="feedback-details">
                <div className="feedback-title correct">
                  <AiOutlineCheckCircle size={24} />
                  <span>Correct!</span>
                </div>
                {currentQuestion?.explanation && (
                  <p className="feedback-explanation">{currentQuestion.explanation}</p>
                )}
              </div>
              <button
                type="button"
                className="exercise-action-btn continue-correct"
                onClick={handleContinue}
              >
                Continue <AiOutlineArrowRight size={16} />
              </button>
            </div>
          )}

          {checkStatus === 'incorrect' && (
            <div className="exercise-feedback-container incorrect">
              <div className="feedback-details">
                <div className="feedback-title incorrect">
                  <AiOutlineClose size={24} />
                  <span>Incorrect</span>
                </div>
                {currentQuestion?.explanation && (
                  <p className="feedback-explanation">{currentQuestion.explanation}</p>
                )}
              </div>
              <div className="practice-ai-coach-actions">
                <button
                  type="button"
                  className="exercise-action-btn practice-ai-coach-btn"
                  onClick={() => setShowAiCoach(true)}
                  title="Ask AI Coach for in-depth explanation"
                >
                  <AiOutlineThunderbolt size={16} />
                  <span>Ask AI Coach</span>
                </button>
                <button
                  type="button"
                  className="exercise-action-btn continue-incorrect"
                  onClick={handleContinue}
                >
                  Got It <AiOutlineArrowRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Notes Slide-Over Modal */}
      {!(isSkipMode || isExam) && (
        <QuizNotesModal
          isOpen={showNotesModal}
          onClose={() => setShowNotesModal(false)}
          lesson={currentLesson}
          sections={normalizedSections}
        />
      )}

      {/* Quiz Settings Modal */}
      <QuizSettingsModal
        isOpen={showQuizSettingsModal}
        onClose={() => setShowQuizSettingsModal(false)}
        showRomaji={localShowRomaji}
        onToggleRomaji={toggleRomaji}
      />

      {/* Practice Session Exit Confirmation Modal */}
      <ConfirmModal
        isOpen={showExitConfirm}
        title={`Exit ${quizMode === 'learning' ? 'Learning Quiz' : quizMode === 'skip' ? 'Skip Exam' : isExam ? 'Certification Exam' : 'Practice Session'}?`}
        message="Your progress for this attempt will be lost. Are you sure you want to return to the curriculum?"
        confirmText="Exit Session"
        cancelText="Keep Practicing"
        variant="warning"
        onConfirm={() => {
          setShowExitConfirm(false);
          if (onExit) onExit();
        }}
        onCancel={() => setShowExitConfirm(false)}
      />

      {/* Feature 2: Ask AI Coach Modal [Placeholder / Beta] */}
      <AiQuizCoachModal
        isOpen={showAiCoach}
        onClose={() => setShowAiCoach(false)}
        question={currentQuestion}
        selectedOptionText={
          currentQuestion?.type === 'word-bank'
            ? selectedChips.map((idx) => currentQuestion.chips[idx]).join(' ')
            : selectedOption !== null && currentQuestion?.options
              ? currentQuestion.options[selectedOption]
              : null
        }
        correctOptionText={
          currentQuestion?.type === 'word-bank'
            ? getWordBankCorrectAnswer(currentQuestion).display
            : currentQuestion?.options && currentQuestion?.correctAnswer !== undefined
              ? currentQuestion.options[currentQuestion.correctAnswer]
              : currentQuestion?.answer
        }
      />
    </div>
  );
}
