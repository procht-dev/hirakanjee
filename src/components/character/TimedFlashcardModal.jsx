import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  AiOutlineClose,
  AiOutlineClockCircle,
  AiOutlineThunderbolt,
  AiOutlineSound,
  AiOutlineTrophy,
  AiOutlineReload,
  AiOutlineFire,
} from 'react-icons/ai';
import { speakJapanese } from '../../utils/audio';
import { sfx } from '../../utils/sfx';
import './TimedFlashcardModal.css';

export default function TimedFlashcardModal({
  isOpen,
  onClose,
  characterList = [],
  scriptName = 'hiragana',
}) {
  const [duration, setDuration] = useState(30); // 15, 30, 45 seconds
  const [gameState, setGameState] = useState('ready'); // 'ready' | 'playing' | 'ended'
  const [timeLeft, setTimeLeft] = useState(30);
  const [currentCard, setCurrentCard] = useState(null);
  const [options, setOptions] = useState([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const timerRef = useRef(null);
  const advanceTimerRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    const focusTimer = setTimeout(() => closeBtnRef.current?.focus(), 20);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(focusTimer);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      if (timerRef.current) clearInterval(timerRef.current);
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      setGameState('ready');
    }
  }, [isOpen]);

  // Filter pool of single characters
  const activePool = useMemo(() => {
    return characterList.filter((c) => c.char && c.char.length === 1 && c.romaji);
  }, [characterList]);

  const generateCard = () => {
    if (!activePool.length) return;
    const target = activePool[Math.floor(Math.random() * activePool.length)];
    const others = activePool.filter((c) => c.char !== target.char);
    const distractors = [...others].sort(() => Math.random() - 0.5).slice(0, 3);
    const opts = [target, ...distractors].sort(() => Math.random() - 0.5);

    setCurrentCard(target);
    setOptions(opts);
    setSelectedOpt(null);
    setFeedback(null);
  };

  const handleStartGame = (chosenDuration = duration) => {
    if (!activePool.length) return;
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    setDuration(chosenDuration);
    setTimeLeft(chosenDuration);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setTotalAnswered(0);
    setCorrectCount(0);
    setGameState('playing');
    generateCard();
  };

  // Timer countdown loop
  useEffect(() => {
    if (gameState !== 'playing') {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setGameState('ended');
          try {
            sfx.playVictory();
          } catch (e) {}
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState]);

  const handleSelectOption = (opt) => {
    if (feedback !== null || gameState !== 'playing') return;

    setSelectedOpt(opt.char);
    const isCorrect = opt.char === currentCard.char;
    setTotalAnswered((t) => t + 1);

    if (isCorrect) {
      try {
        sfx.playCorrect();
      } catch (e) {}
      const comboMult = streak >= 5 ? 2.0 : streak >= 3 ? 1.5 : 1.0;
      setScore((s) => s + Math.round(100 * comboMult));
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      if (nextStreak > maxStreak) setMaxStreak(nextStreak);
      setCorrectCount((c) => c + 1);
      setFeedback('correct');

      advanceTimerRef.current = setTimeout(() => {
        generateCard();
      }, 350);
    } else {
      try {
        sfx.playIncorrect();
      } catch (e) {}
      setStreak(0);
      setFeedback('incorrect');

      advanceTimerRef.current = setTimeout(() => {
        generateCard();
      }, 700);
    }
  };

  if (!isOpen) return null;

  const timerPercent = Math.max(0, Math.min(100, (timeLeft / duration) * 100));
  const accuracy = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;

  return (
    <div className="flashcard-modal-overlay" onClick={onClose}>
      <div
        className="flashcard-modal-container"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="flashcard-modal-title"
      >
        {/* Header Bar */}
        <div className="flashcard-modal-header">
          <div className="flashcard-title-group">
            <span className="flashcard-badge">
              <AiOutlineThunderbolt size={14} /> Speed Blitz Drill
            </span>
            <h3 id="flashcard-modal-title">{scriptName.toUpperCase()} Fast Flashcards</h3>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="flashcard-close-btn"
            onClick={onClose}
            aria-label="Close flashcard drill"
          >
            <AiOutlineClose size={20} />
          </button>
        </div>

        {/* READY / SETUP SCREEN */}
        {gameState === 'ready' && (
          <div className="flashcard-ready-state">
            <div className="blitz-hero-icon">
              <AiOutlineFire size={48} />
            </div>
            <h2>Timed Character Sprint</h2>
            <p>
              Test your rapid character recognition under time pressure! Identify as many{' '}
              {scriptName} characters as possible before the clock hits zero.
            </p>

            <div className="duration-picker">
              <span className="duration-label">Select Sprint Duration:</span>
              <div className="duration-btns">
                {[15, 30, 45].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    className={`duration-btn ${duration === sec ? 'active' : ''}`}
                    onClick={() => setDuration(sec)}
                  >
                    <AiOutlineClockCircle size={14} />
                    <span>{sec}s</span>
                  </button>
                ))}
              </div>
            </div>

            {activePool.length === 0 ? (
              <p style={{ color: 'var(--brand-primary, #ea580c)', fontWeight: 600 }}>
                Unlock {scriptName === 'kanji' ? 'JLPT N5 or N4 Kanji lessons' : `${scriptName} characters`} on the Learn page first to start this drill.
              </p>
            ) : (
              <button
                type="button"
                className="blitz-start-btn"
                onClick={() => handleStartGame(duration)}
              >
                Start Sprint Now
              </button>
            )}
          </div>
        )}

        {/* PLAYING SCREEN */}
        {gameState === 'playing' && currentCard && (
          <div className="flashcard-play-state">
            {/* Timer and Metrics Bar */}
            <div className="blitz-metrics-bar">
              <div className="blitz-metric">
                <span className="metric-label">Time</span>
                <span className={`metric-val ${timeLeft <= 5 ? 'time-urgent' : ''}`}>
                  {timeLeft}s
                </span>
              </div>
              <div className="blitz-metric">
                <span className="metric-label">Streak</span>
                <span className={`metric-val streak-val ${streak >= 3 ? 'on-fire' : ''}`}>
                  {streak >= 3 && <AiOutlineFire size={14} />} {streak}
                </span>
              </div>
              <div className="blitz-metric">
                <span className="metric-label">Score</span>
                <span className="metric-val score-val">{score}</span>
              </div>
            </div>

            {/* Visual Timer Progress Bar */}
            <div className="blitz-timer-bar-track">
              <div
                className={`blitz-timer-bar-fill ${timeLeft <= 5 ? 'urgent' : ''}`}
                style={{ width: `${timerPercent}%` }}
              />
            </div>

            {/* Flashcard Hero Center */}
            <div className="blitz-card-hero">
              <div className="blitz-character-display">{currentCard.char}</div>
              <button
                type="button"
                className="blitz-sound-btn"
                onClick={() => speakJapanese(currentCard.char)}
                title="Pronounce"
                aria-label={`Pronounce ${currentCard.char}`}
              >
                <AiOutlineSound size={20} />
              </button>
            </div>

            {/* 4 Fast Choices */}
            <div className="blitz-options-grid">
              {options.map((opt) => {
                let btnCls = 'blitz-option-btn';
                if (selectedOpt === opt.char) {
                  btnCls += feedback === 'correct' ? ' is-correct' : ' is-wrong';
                } else if (feedback === 'incorrect' && opt.char === currentCard.char) {
                  btnCls += ' is-reveal';
                }

                return (
                  <button
                    key={opt.char}
                    type="button"
                    className={btnCls}
                    onClick={() => handleSelectOption(opt)}
                    disabled={feedback !== null}
                  >
                    <span className="blitz-romaji">{opt.romaji}</span>
                    {opt.meaning && <span className="blitz-submeaning">{opt.meaning}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* RESULTS SCREEN */}
        {gameState === 'ended' && (
          <div className="flashcard-ended-state">
            <div className="results-trophy-icon">
              <AiOutlineTrophy size={48} />
            </div>
            <h2>Sprint Completed!</h2>
            <div className="results-big-score">{score} pts</div>

            <div className="results-grid">
              <div className="results-metric-card">
                <span className="res-card-label">Answered</span>
                <span className="res-card-num">{totalAnswered}</span>
              </div>
              <div className="results-metric-card">
                <span className="res-card-label">Accuracy</span>
                <span className="res-card-num">{accuracy}%</span>
              </div>
              <div className="results-metric-card">
                <span className="res-card-label">Max Streak</span>
                <span className="res-card-num on-fire">{maxStreak}</span>
              </div>
            </div>

            <div className="results-actions-row">
              <button
                type="button"
                className="blitz-start-btn"
                onClick={() => handleStartGame(duration)}
              >
                <AiOutlineReload size={16} /> Sprint Again
              </button>
              <button type="button" className="blitz-exit-btn" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
