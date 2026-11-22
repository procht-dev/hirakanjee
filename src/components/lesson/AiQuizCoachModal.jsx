import React, { useState, useEffect } from 'react';
import {
  AiOutlineClose,
  AiOutlineThunderbolt,
  AiOutlineSound,
  AiOutlineCheckCircle,
  AiOutlineReload,
} from 'react-icons/ai';
import { speakJapanese } from '../../utils/audio';
import { aiService } from '../../services/aiService';
import './AiQuizCoachModal.css';

/**
 * Feature 2: Ask AI Coach (Quiz Explanations) [Placeholder / Beta]
 *
 * This component provides an in-quiz AI coach drawer/modal that breaks down why
 * a specific answer was incorrect and explains the underlying grammar rule.
 *
 * Future modification notes:
 * - Can be hooked into deep LLM prompt engineering for adaptive Socratic questioning.
 * - Monetization: can be gated via AI_CONFIG.features.quizMistakeCoach.requiresPremium.
 */
export default function AiQuizCoachModal({
  isOpen,
  onClose,
  question,
  selectedOptionText,
  correctOptionText,
}) {
  const [loading, setLoading] = useState(false);
  const [explanationData, setExplanationData] = useState(null);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const audioTimerRef = React.useRef(null);
  const closeBtnRef = React.useRef(null);

  useEffect(() => {
    return () => {
      if (audioTimerRef.current) clearTimeout(audioTimerRef.current);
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
    if (!isOpen || !question) return;

    let isMounted = true;
    setLoading(true);

    aiService
      .explainQuizMistake({
        prompt: question.prompt || question.question,
        selectedOption: selectedOptionText,
        correctOption: correctOptionText,
        explanation: question.explanation,
        category: question.categoryLabel || question.category,
      })
      .then((res) => {
        if (isMounted) {
          setExplanationData(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error('AI Coach mistake explanation error:', err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, question, selectedOptionText, correctOptionText]);

  if (!isOpen) return null;

  const handlePlayAudio = (text) => {
    if (!text) return;
    if (audioTimerRef.current) clearTimeout(audioTimerRef.current);
    setAudioPlaying(true);
    speakJapanese(text);
    audioTimerRef.current = setTimeout(() => setAudioPlaying(false), 1400);
  };

  const cleanHtml = (text) => {
    if (!text || typeof text !== 'string') return '';
    return text
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&mdash;/g, '—')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/<[^>]+>/g, '')
      .trim();
  };

  return (
    <div className="ai-coach-modal-backdrop" onClick={onClose}>
      <div
        className="ai-coach-modal-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-coach-modal-title"
      >
        {/* Header */}
        <div className="ai-coach-modal-header">
          <div className="ai-coach-title-group">
            <div className="ai-coach-icon-badge">
              <AiOutlineThunderbolt size={18} />
            </div>
            <div>
              <h3 id="ai-coach-modal-title">Ask AI Coach</h3>
              <span className="ai-coach-tagline">Offline Grammar & Mistake Analysis</span>
            </div>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="ai-coach-close-btn"
            onClick={onClose}
            title="Close Coach"
            aria-label="Close AI Coach modal"
          >
            <AiOutlineClose size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="ai-coach-modal-body">
          {/* Question Summary */}
          <div className="ai-coach-question-box">
            <div className="question-prompt-row">
              <span className="q-label">Question:</span>
              <p className="q-text">{cleanHtml(question?.prompt || question?.question)}</p>
              {question?.audioText && (
                <button
                  type="button"
                  className={`mini-audio-btn ${audioPlaying ? 'active' : ''}`}
                  onClick={() => handlePlayAudio(question.audioText)}
                  title="Listen to question audio"
                  aria-label="Listen to question audio"
                >
                  <AiOutlineSound size={16} />
                </button>
              )}
            </div>

            <div className="answers-comparison-grid">
              <div className="ans-comparison-item your-choice">
                <span className="ans-comparison-label">Your Answer:</span>
                <span className="ans-comparison-val">{cleanHtml(selectedOptionText) || '(Skipped / Unanswered)'}</span>
              </div>
              <div className="ans-comparison-item correct-choice">
                <span className="ans-comparison-label">Correct Answer:</span>
                <span className="ans-comparison-val">{cleanHtml(correctOptionText || question?.answer)}</span>
              </div>
            </div>
          </div>

          {/* AI Explanation Content */}
          {loading ? (
            <div className="ai-coach-loading">
              <AiOutlineReload className="spin-icon" size={24} />
              <p>Consulting offline AI Coach...</p>
            </div>
          ) : explanationData ? (
            <div className="ai-coach-response">
              <div className="response-section">
                <div className="section-heading">
                  <AiOutlineCheckCircle size={16} />
                  <h4>Why This Is Correct</h4>
                </div>
                <p className="response-text">{cleanHtml(explanationData.explanation)}</p>
              </div>

              {explanationData.tip && (
                <div className="response-tip-card">
                  <span className="tip-badge">Coach Tip</span>
                  <p>{cleanHtml(explanationData.tip)}</p>
                </div>
              )}

              {explanationData.nextStep && (
                <div className="response-next-step">
                  <span className="next-step-label">Practice Recommendation:</span>
                  <p>{cleanHtml(explanationData.nextStep)}</p>
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="ai-coach-modal-footer">
          <button type="button" className="ai-coach-action-btn" onClick={onClose}>
            Back to Quiz
          </button>
        </div>
      </div>
    </div>
  );
}
