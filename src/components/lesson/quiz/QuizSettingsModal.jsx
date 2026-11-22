import React, { useEffect, useRef } from 'react';
import { AiOutlineSetting, AiOutlineClose } from 'react-icons/ai';

export default function QuizSettingsModal({ isOpen, onClose, showRomaji, onToggleRomaji }) {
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

  if (!isOpen) return null;

  return (
    <div className="practice-modal-backdrop" onClick={onClose}>
      <div
        className="practice-settings-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quiz-settings-modal-title"
      >
        <div className="notes-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AiOutlineSetting size={20} />
            <h3 id="quiz-settings-modal-title">Quiz Settings</h3>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close quiz settings modal"
          >
            <AiOutlineClose size={18} />
          </button>
        </div>
        <div className="quiz-settings-body">
          <div className="quiz-setting-row">
            <div className="quiz-setting-info">
              <span id="quiz-romaji-label" className="quiz-setting-title">Romaji Guide</span>
              <span className="quiz-setting-desc">
                Show pronunciation and reading guides for Japanese characters and sentences.
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={Boolean(showRomaji)}
              aria-labelledby="quiz-romaji-label"
              className={`quiz-toggle-switch ${showRomaji ? 'active' : ''}`}
              onClick={onToggleRomaji}
              title={showRomaji ? 'Disable Romaji guide' : 'Enable Romaji guide'}
            >
              <span className="toggle-switch-handle" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

