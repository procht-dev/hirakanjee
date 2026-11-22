import React, { useEffect, useRef } from 'react';
import { AiOutlineClose } from 'react-icons/ai';

export default function QuizNotesModal({ isOpen, onClose, lesson, sections = [] }) {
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
        className="practice-notes-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quiz-notes-modal-title"
      >
        <div className="notes-modal-header">
          <h3 id="quiz-notes-modal-title">{lesson?.shortTitle || lesson?.title} - Notes</h3>
          <button
            ref={closeBtnRef}
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close notes modal"
          >
            <AiOutlineClose size={18} />
          </button>
        </div>
        <div className="notes-modal-body">
          {sections.map((sec, sIdx) => (
            <div key={sIdx} className="notes-section">
              <h4>{sec.title}</h4>
              {sec.content && <p>{sec.content}</p>}
              {sec.table && (
                <table className="notes-table">
                  <thead>
                    <tr>
                      {sec.table.headers.map((h, i) => (
                        <th key={i}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sec.table.rows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

