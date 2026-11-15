import React from 'react';
import { AiOutlineSetting, AiOutlineClose } from 'react-icons/ai';

export default function QuizSettingsModal({ isOpen, onClose, showRomaji, onToggleRomaji }) {
  if (!isOpen) return null;

  return (
    <div className="practice-modal-backdrop" onClick={onClose}>
      <div className="practice-settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="notes-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AiOutlineSetting size={20} />
            <h3>Quiz Settings</h3>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <AiOutlineClose size={18} />
          </button>
        </div>
        <div className="quiz-settings-body">
          <div className="quiz-setting-row">
            <div className="quiz-setting-info">
              <span className="quiz-setting-title">Romaji Guide</span>
              <span className="quiz-setting-desc">
                Show pronunciation and reading guides for Japanese characters and sentences.
              </span>
            </div>
            <button
              type="button"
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

