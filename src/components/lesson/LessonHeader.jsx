import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AiOutlineArrowLeft, AiOutlineArrowRight } from 'react-icons/ai';
import { allN4Lessons } from '../../data/n4/n4Curriculum';
import { allN3Lessons } from '../../data/n3/n3Curriculum';

const n4IdSet = new Set(allN4Lessons.map((l) => l.id));
const n3IdSet = new Set(allN3Lessons.map((l) => l.id));

/**
 * LessonHeader component.
 * Renders the top navigation bar with breadcrumbs, prev/next lesson pagination, and Romaji toggle.
 *
 * @param {Object} props
 * @param {Object} props.currentLesson
 * @param {Object} [props.prevLesson]
 * @param {Object} [props.nextLesson]
 * @param {Object} [props.currentSection]
 * @param {number} [props.sectionLessonNumber]
 * @param {boolean} [props.shouldShowRomaji]
 * @param {Function} [props.onToggleRomaji]
 * @param {Function} [props.onExitRequest]
 */
export default function LessonHeader({
  currentLesson,
  prevLesson,
  nextLesson,
  currentSection,
  sectionLessonNumber,
  shouldShowRomaji,
  onToggleRomaji,
  onExitRequest,
}) {
  const navigate = useNavigate();

  const getLessonLevel = (l) => {
    if (!l) return 'n5';
    if (n3IdSet.has(l.id) || l.id?.startsWith('n3-')) return 'n3';
    if (n4IdSet.has(l.id) || l.id?.startsWith('n4-')) return 'n4';
    return 'n5';
  };

  return (
    <div className="lesson-nav-bar">
      {onExitRequest ? (
        <button type="button" onClick={onExitRequest} className="lesson-nav-back">
          <AiOutlineArrowLeft size={16} />
          <span>Back to Curriculum</span>
        </button>
      ) : (
        <Link to="/learn" className="lesson-nav-back">
          <AiOutlineArrowLeft size={16} />
          <span>Back to Curriculum</span>
        </Link>
      )}

      <div className="lesson-nav-pagination">
        {prevLesson ? (
          <button
            onClick={() => {
              const level = getLessonLevel(prevLesson);
              navigate(`/learn/${level}/${prevLesson.id}`);
            }}
            className="lesson-nav-btn"
            title={prevLesson.shortTitle || prevLesson.title}
          >
            <AiOutlineArrowLeft size={14} /> Prev: Lesson {prevLesson.number}
          </button>
        ) : (
          <span className="lesson-nav-btn disabled">First Lesson</span>
        )}

        {currentSection && (
          <span className="lesson-nav-indicator">
            {(currentSection.title || '').replace(/^\d+\.\s*/, '')}: Lesson {sectionLessonNumber || 1} of{' '}
            {currentSection.lessons?.length || 1}
          </span>
        )}

        {nextLesson ? (
          <button
            onClick={() => {
              const level = getLessonLevel(nextLesson);
              navigate(`/learn/${level}/${nextLesson.id}`);
            }}
            className="lesson-nav-btn"
            title={nextLesson.shortTitle || nextLesson.title}
          >
            Next: Lesson {nextLesson.number} <AiOutlineArrowRight size={14} />
          </button>
        ) : (
          <span className="lesson-nav-btn disabled">End of Curriculum</span>
        )}
      </div>

      {onToggleRomaji && (
        <button
          type="button"
          className={`romaji-header-toggle-btn ${shouldShowRomaji ? 'active' : ''}`}
          onClick={onToggleRomaji}
          title={shouldShowRomaji ? 'Disable Romaji guide' : 'Enable Romaji guide'}
        >
          <span>Romaji:</span>
          <span className="romaji-state-label">
            {shouldShowRomaji ? 'ON' : 'OFF'}
          </span>
        </button>
      )}
    </div>
  );
}
