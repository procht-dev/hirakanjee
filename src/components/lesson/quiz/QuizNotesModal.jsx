import React from 'react';
import { AiOutlineClose } from 'react-icons/ai';

export default function QuizNotesModal({ isOpen, onClose, lesson, sections = [] }) {
  if (!isOpen) return null;

  return (
    <div className="practice-modal-backdrop" onClick={onClose}>
      <div className="practice-notes-modal" onClick={(e) => e.stopPropagation()}>
        <div className="notes-modal-header">
          <h3>{lesson?.shortTitle || lesson?.title} - Notes</h3>
          <button className="modal-close-btn" onClick={onClose}>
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

