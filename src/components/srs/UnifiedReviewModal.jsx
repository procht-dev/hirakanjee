import React, { useState, useEffect, useRef } from 'react';
import {
  AiOutlineClose,
  AiOutlineCheckCircle,
  AiOutlineCloseCircle,
  AiOutlineSound,
  AiOutlineThunderbolt,
  AiOutlineTrophy,
  AiOutlineArrowRight,
} from 'react-icons/ai';
import { speakJapanese } from '../../utils/audio';
import { sfx } from '../../utils/sfx';
import { getMistakeBank, recordMistakeReview } from '../../utils/mistakeBank';
import './UnifiedReviewModal.css';

export default function UnifiedReviewModal({ isOpen, onClose }) {
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isSelfCheckRevealed, setIsSelfCheckRevealed] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);
  const [scoreCount, setScoreCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const closeBtnRef = useRef(null);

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

  // Load reviews on open
  useEffect(() => {
    if (!isOpen) return;

    const mistakes = getMistakeBank();
    const reviewCards = [];

    // 1. Add ghost mistake cards
    mistakes.forEach((m) => {
      const hasOptions = Array.isArray(m.options) && m.options.length >= 2;
      reviewCards.push({
        id: m.id,
        source: 'ghost',
        type: m.type || 'grammar',
        prompt: m.prompt,
        question: m.question,
        options: hasOptions ? m.options : [],
        isSelfCheck: !hasOptions,
        correctAnswer: m.correctAnswer,
        explanation: m.explanation,
      });
    });

    // 2. Add fallback practice cards if mistake bank is small
    if (reviewCards.length < 5) {
      const fallbackDeck = [
        {
          id: 'fb-1',
          source: 'core',
          type: 'particle',
          prompt: 'Select the correct particle for the topic marker:',
          question: '私___ 田中 です。',
          options: ['は', 'が', 'を', 'に'],
          correctAnswer: 'は',
          explanation: 'は (pronounced wa) marks the main topic of the sentence.',
        },
        {
          id: 'fb-2',
          source: 'core',
          type: 'verb',
          prompt: 'What is the polite present-affirmative form of 食べる (to eat)?',
          question: 'パンを ___。',
          options: ['食べます', '食べた', '食べない', '食べません'],
          correctAnswer: '食べます',
          explanation: 'Group 2 ichidan verb: drop -ru and attach -masu -> 食べます。',
        },
        {
          id: 'fb-3',
          source: 'core',
          type: 'adjective',
          prompt: 'What is the past tense of the i-adjective おいしい (delicious)?',
          question: '昨日のラーメンは とても ___。',
          options: ['おいしかったです', 'おいしいでした', 'おいしくない', 'おいしいかったです'],
          correctAnswer: 'おいしかったです',
          explanation: 'Drop the final -i and add -katta desu -> おいしかったです。',
        },
        {
          id: 'fb-4',
          source: 'core',
          type: 'vocab',
          prompt: 'What is the Japanese word for "tomorrow"?',
          question: '___ 会いましょう。',
          options: ['あした', 'きのう', 'きょう', 'おととい'],
          correctAnswer: 'あした',
          explanation: 'あした (ashita) means tomorrow.',
        },
        {
          id: 'fb-5',
          source: 'core',
          type: 'particle',
          prompt: 'Which particle marks the destination of movement (going to school)?',
          question: '学校 ___ 行きます。',
          options: ['へ', 'で', 'から', 'を'],
          correctAnswer: 'へ',
          explanation: 'へ (e) or に (ni) marks the destination of movement verbs like 行きます。',
        },
      ];

      for (const fb of fallbackDeck) {
        if (reviewCards.length >= 8) break;
        if (!reviewCards.some((r) => r.id === fb.id)) {
          reviewCards.push(fb);
        }
      }
    }

    // Shuffle options for cards
    const prepared = reviewCards.slice(0, 10).map((card) => {
      const opts = [...card.options];
      // Simple shuffle
      for (let i = opts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [opts[i], opts[j]] = [opts[j], opts[i]];
      }
      return { ...card, shuffledOptions: opts };
    });

    setCards(prepared);
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsSelfCheckRevealed(false);
    setIsAnswered(false);
    setScoreCount(0);
    setIsFinished(false);
  }, [isOpen]);

  if (!isOpen) return null;

  const currentCard = cards[currentIndex];

  const handleSelectOption = (opt) => {
    if (isAnswered) return;
    setSelectedOption(opt);
    setIsAnswered(true);

    const isCorrect = opt === currentCard.correctAnswer;
    if (isCorrect) {
      sfx.playCorrect();
      setScoreCount((c) => c + 1);
      if (currentCard.source === 'ghost') {
        recordMistakeReview(currentCard.id, true);
      }
    } else {
      sfx.playIncorrect();
      if (currentCard.source === 'ghost') {
        recordMistakeReview(currentCard.id, false);
      }
    }
  };

  const handleSelfCheckVerdict = (recalled) => {
    if (isAnswered) return;
    setSelectedOption(recalled ? currentCard.correctAnswer : '__missed__');
    setIsAnswered(true);
    if (recalled) {
      sfx.playCorrect();
      setScoreCount((c) => c + 1);
    } else {
      sfx.playIncorrect();
    }
    if (currentCard.source === 'ghost') {
      recordMistakeReview(currentCard.id, recalled);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < cards.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setIsSelfCheckRevealed(false);
      setIsAnswered(false);
    } else {
      setIsFinished(true);
      try {
        sfx?.playVictory?.();
      } catch (e) {}
    }
  };

  return (
    <div className="unified-review-overlay" onClick={onClose}>
      <div
        className="unified-review-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="unified-review-title"
      >
        {/* Header */}
        <div className="unified-review-header">
          <div className="review-header-left">
            <span id="unified-review-title" className="review-badge-pill">
              <AiOutlineThunderbolt size={14} />
              <span>Multi-Modal SRS Review</span>
            </span>
            {!isFinished && (
              <span className="review-counter">
                Card {currentIndex + 1} of {cards.length}
              </span>
            )}
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="review-close-btn"
            onClick={onClose}
            aria-label="Close review modal"
          >
            <AiOutlineClose size={18} />
          </button>
        </div>

        {!isFinished && currentCard ? (
          <div className="review-card-body">
            {/* Source Tag */}
            {currentCard.source === 'ghost' && (
              <div className="ghost-card-indicator">
                Targeted Mistake Review
              </div>
            )}

            <div className="review-prompt">{currentCard.prompt}</div>

            {currentCard.question && (
              <div className="review-question-box">
                <span className="review-question-text">{currentCard.question}</span>
                <button
                  type="button"
                  className="review-sound-btn"
                  onClick={() => speakJapanese(currentCard.question.replace(/___/g, ''))}
                  title="Pronounce question"
                  aria-label="Pronounce question"
                >
                  <AiOutlineSound size={18} />
                </button>
              </div>
            )}

            {/* Options Grid or Two-Step Flashcard Self-Check */}
            {currentCard.isSelfCheck ? (
              <div className="review-options-grid">
                {!isSelfCheckRevealed && !isAnswered ? (
                  <>
                    <div className="review-question-box">
                      <span className="review-question-text" style={{ fontSize: '0.98rem', color: 'var(--text-secondary)' }}>
                        Recall the correct Japanese answer in your head, then reveal to check yourself.
                      </span>
                    </div>
                    <div className="review-action-row" style={{ justifyContent: 'center' }}>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => setIsSelfCheckRevealed(true)}
                      >
                        Reveal Answer
                      </button>
                    </div>
                  </>
                ) : !isAnswered ? (
                  <>
                    <div className="review-question-box">
                      <span className="review-question-text" style={{ fontSize: '1rem' }}>
                        Correct Answer: <strong>{currentCard.correctAnswer}</strong>
                      </span>
                    </div>
                    <div className="review-action-row" style={{ gap: '10px', justifyContent: 'flex-start' }}>
                      <button
                        type="button"
                        className="review-option-btn"
                        style={{ flex: 1, justifyContent: 'center', fontWeight: 700 }}
                        onClick={() => handleSelfCheckVerdict(true)}
                      >
                        I Recalled It
                      </button>
                      <button
                        type="button"
                        className="review-option-btn"
                        style={{ flex: 1, justifyContent: 'center' }}
                        onClick={() => handleSelfCheckVerdict(false)}
                      >
                        Needs Review
                      </button>
                    </div>
                  </>
                ) : (
                  <div className={`review-option-btn ${selectedOption === currentCard.correctAnswer ? 'correct' : 'incorrect'}`}>
                    <span className="opt-label">Correct Answer: <strong>{currentCard.correctAnswer}</strong></span>
                  </div>
                )}
              </div>
            ) : (
              <div className="review-options-grid">
                {currentCard.shuffledOptions.map((opt, idx) => {
                  const isSelected = selectedOption === opt;
                  const isCorrect = opt === currentCard.correctAnswer;
                  let optClass = 'review-option-btn';

                  if (isAnswered) {
                    if (isCorrect) optClass += ' correct';
                    else if (isSelected) optClass += ' incorrect';
                    else optClass += ' disabled';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      className={optClass}
                      onClick={() => handleSelectOption(opt)}
                      disabled={isAnswered}
                    >
                      <span className="opt-key">{idx + 1}</span>
                      <span className="opt-label">{opt}</span>
                      {isAnswered && isCorrect && <AiOutlineCheckCircle className="opt-status-icon" size={18} />}
                      {isAnswered && isSelected && !isCorrect && (
                        <AiOutlineCloseCircle className="opt-status-icon" size={18} />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Explanation Drawer */}
            {isAnswered && (
              <div className="review-explanation-card">
                <div className="explanation-title">
                  {selectedOption === currentCard.correctAnswer ? 'Correct!' : 'Explanation:'}
                </div>
                <p className="explanation-desc">{currentCard.explanation}</p>
                <div className="review-action-row">
                  <button type="button" className="btn-primary review-next-btn" onClick={handleNext}>
                    {currentIndex + 1 < cards.length ? 'Next Card' : 'Finish Session'}
                    <AiOutlineArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Finished Screen */
          <div className="review-summary-body">
            <div className="summary-trophy-wrapper">
              <AiOutlineTrophy size={48} className="summary-trophy-icon" />
            </div>
            <h2>Review Session Complete!</h2>
            <p className="summary-sub">
              You reviewed {cards.length} cards with a score of {scoreCount}/{cards.length} (
              {cards.length > 0 ? Math.round((scoreCount / cards.length) * 100) : 100}%).
            </p>

            <div className="summary-stats-pills">
              <div className="summary-pill srs">
                <AiOutlineCheckCircle size={18} />
                <span>{cards.length > 0 ? Math.round((scoreCount / cards.length) * 100) : 100}% Accuracy</span>
              </div>
              <div className="summary-pill srs">
                <AiOutlineThunderbolt size={18} />
                <span>SRS Intervals Advanced</span>
              </div>
            </div>

            <div className="summary-actions">
              <button type="button" className="btn-primary" onClick={onClose}>
                Done & Return to Dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
