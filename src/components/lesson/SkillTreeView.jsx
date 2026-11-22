import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AiOutlineCheck,
  AiOutlineLock,
  AiOutlinePlayCircle,
  AiOutlineArrowRight,
  AiOutlineTrophy,
  AiOutlineAppstore,
  AiOutlineClockCircle,
  AiOutlineHighlight,
  AiOutlineThunderbolt,
  AiOutlineLink,
  AiOutlineRead,
  AiOutlineCustomerService,
  AiOutlineCompass,
  AiOutlineBook,
  AiOutlineSound,
} from 'react-icons/ai';
import { getTracksForLevel } from '../../utils/skillTreeData';
import { isLessonUnlocked, isLessonCompleted, isLevelUnlocked } from '../../utils/progression';
import { allN5Lessons } from '../../data/n5/n5Curriculum';
import {
  n4GrammarLessons,
  n4VerbLessons,
  n4AdjectiveLessons,
  n4KanjiLessons,
  n4ListeningLessons,
  n4PracticeLessons,
} from '../../data/n4/n4Curriculum';
import {
  n3GrammarLessons,
  n3KanjiVideoLessons,
  n3DrillLessons,
  n3StrategyLessons,
} from '../../data/n3/n3Curriculum';
import { speakJapanese } from '../../utils/audio';
import { getLessonPreviewExample } from '../../utils/lessonPreview';
import './SkillTreeView.css';

const TRACK_ICON_MAP = {
  foundations: AiOutlineAppstore,
  time: AiOutlineClockCircle,
  adjectives: AiOutlineHighlight,
  verbs: AiOutlineThunderbolt,
  particles: AiOutlineLink,
  vocab: AiOutlineBook,
  social: AiOutlineCompass,
  listening: AiOutlineCustomerService,
  grammar: AiOutlineRead,
  practice: AiOutlineCompass,
  reading: AiOutlineRead,
  trophy: AiOutlineTrophy,
};

// Horizontal serpentine offsets (in px) for Duolingo-style stepping stones
const SERPENTINE_OFFSETS = [0, -44, -68, -44, 0, 44, 68, 44];

export default function SkillTreeView({ level = 'N5', progData = {}, lessonProgress = {} }) {
  const tracks = getTracksForLevel(level);
  const [selectedNodeId, setSelectedNodeId] = useState(null);

  useEffect(() => {
    setSelectedNodeId(null);
  }, [level]);

  // Build lesson lookup map
  const allLessonsMap = useMemo(() => {
    const map = {};
    if (level === 'N5') {
      allN5Lessons.forEach((l) => {
        map[l.id] = l;
      });
    } else if (level === 'N4') {
      [
        ...n4GrammarLessons,
        ...n4VerbLessons,
        ...n4AdjectiveLessons,
        ...n4KanjiLessons,
        ...n4ListeningLessons,
        ...n4PracticeLessons,
      ].forEach((l) => {
        map[l.id] = l;
      });
    } else if (level === 'N3') {
      [
        ...n3GrammarLessons,
        ...n3KanjiVideoLessons,
        ...n3DrillLessons,
        ...n3StrategyLessons,
      ].forEach((l) => {
        map[l.id] = l;
      });
    }
    return map;
  }, [level]);

  const scrollToUnit = (trackId) => {
    const el = document.getElementById(`unit-${trackId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="skill-tree-container">
      {/* Unit Quick-Jump Bar */}
      <div className="skill-unit-jump-bar">
        {tracks.map((track, idx) => {
          const TrackIcon = TRACK_ICON_MAP[track.icon] || AiOutlineBook;
          const total = track.lessonIds.length;
          const completed = track.lessonIds.filter(
            (id) =>
              isLessonCompleted(id, progData) ||
              lessonProgress[`${level}-${id}`]?.completed ||
              lessonProgress[id]?.completed
          ).length;
          return (
            <button
              key={track.id}
              type="button"
              className="unit-jump-pill"
              onClick={() => scrollToUnit(track.id)}
              style={{ '--unit-accent': track.color }}
            >
              <TrackIcon size={15} />
              <span>Unit {idx + 1}: {track.name}</span>
              <span className="unit-jump-count">{completed}/{total}</span>
            </button>
          );
        })}
      </div>

      {/* Serpentine Units Path */}
      <div className="duolingo-units-stream">
        {tracks.map((track, unitIdx) => {
          const TrackIcon = TRACK_ICON_MAP[track.icon] || AiOutlineBook;
          const totalCount = track.lessonIds.length;
          const completedCount = track.lessonIds.filter(
            (id) =>
              isLessonCompleted(id, progData) ||
              lessonProgress[`${level}-${id}`]?.completed ||
              lessonProgress[id]?.completed
          ).length;
          const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

          // Determine active (next uncompleted unlocked) lesson in this unit
          const firstCurrentId = track.lessonIds.find((id) => {
            const done =
              isLessonCompleted(id, progData) ||
              lessonProgress[`${level}-${id}`]?.completed ||
              lessonProgress[id]?.completed;
            const unlocked = isLessonUnlocked(id, level, progData);
            return unlocked && !done;
          });

          return (
            <section
              key={track.id}
              id={`unit-${track.id}`}
              className="duo-unit-section"
              style={{ '--unit-color': track.color }}
            >
              {/* Unit Header Banner */}
              <div className="duo-unit-banner">
                <div className="duo-unit-banner-left">
                  <div className="duo-unit-badge">
                    <TrackIcon size={18} />
                    <span>UNIT {unitIdx + 1}</span>
                  </div>
                  <h3>{track.name}</h3>
                  <p>{track.description}</p>
                </div>
                <div className="duo-unit-banner-right">
                  <div className="duo-unit-progress-label">
                    <span>{completedCount} / {totalCount} Completed</span>
                    <strong>{pct}%</strong>
                  </div>
                  <div className="duo-unit-progress-track">
                    <div className="duo-unit-progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>

              {/* Serpentine Stepping Stones */}
              <div className="duo-stepping-path">
                {track.lessonIds.map((lessonId, nodeIdx) => {
                  const lesson = allLessonsMap[lessonId];
                  const title = lesson?.shortTitle || lesson?.title || lessonId;
                  const fullTitle = lesson?.title || title;
                  const subtitle = lesson?.subtitle || lesson?.description || '';
                  const previewExample = getLessonPreviewExample(lesson);
                  const sampleJp =
                    previewExample?.jp ||
                    lesson?.examples?.[0]?.jp ||
                    lesson?.sections?.[0]?.examples?.[0]?.jp ||
                    null;

                  const unlocked = isLessonUnlocked(lessonId, level, progData);
                  const completed =
                    isLessonCompleted(lessonId, progData) ||
                    lessonProgress[`${level}-${lessonId}`]?.completed ||
                    lessonProgress[lessonId]?.completed;
                  const isCurrent = lessonId === firstCurrentId;

                  const dbEntry =
                    lessonProgress[`${level}-${lessonId}`] || lessonProgress[lessonId];
                  const bestScore =
                    dbEntry?.quizScore ??
                    dbEntry?.bestScore ??
                    progData.lessons?.[lessonId]?.quizScore ??
                    progData.lessons?.[lessonId]?.bestScore ??
                    0;
                  const levelIsUnlocked = isLevelUnlocked(level, progData);
                  const prevLessonId = nodeIdx > 0 ? track.lessonIds[nodeIdx - 1] : null;
                  const prevLessonTitle = prevLessonId
                    ? allLessonsMap[prevLessonId]?.shortTitle || allLessonsMap[prevLessonId]?.title
                    : null;

                  const offsetPx = SERPENTINE_OFFSETS[nodeIdx % SERPENTINE_OFFSETS.length];
                  const isSelected = selectedNodeId === `${level}-${lessonId}`;

                  let statusClass = 'locked';
                  if (completed) statusClass = 'completed';
                  else if (isCurrent) statusClass = 'current';
                  else if (unlocked) statusClass = 'unlocked';

                  return (
                    <div
                      key={lessonId}
                      className={`duo-node-wrapper${isSelected ? ' is-selected' : ''}`}
                      style={{ '--node-offset': `${offsetPx}px` }}
                    >
                      {/* Connector line to next node */}
                      {nodeIdx < track.lessonIds.length - 1 && (
                        <div
                          className={`duo-path-connector ${completed ? 'completed' : ''}`}
                        />
                      )}

                      {isCurrent && !isSelected && (
                        <div className="duo-start-callout">START</div>
                      )}

                      <button
                        type="button"
                        className={`duo-stone-btn ${statusClass} ${isSelected ? 'selected' : ''}`}
                        onClick={() =>
                          setSelectedNodeId(isSelected ? null : `${level}-${lessonId}`)
                        }
                        aria-label={fullTitle}
                      >
                        <div className="duo-stone-inner">
                          {completed ? (
                            <AiOutlineCheck size={26} />
                          ) : unlocked ? (
                            <AiOutlinePlayCircle size={26} />
                          ) : (
                            <AiOutlineLock size={22} />
                          )}
                        </div>
                        {bestScore > 0 && (
                          <span className="duo-stone-score-pill">{bestScore}%</span>
                        )}
                      </button>

                      <span className="duo-node-caption">{title}</span>

                      {/* Popover Card when node is clicked */}
                      {isSelected && (
                        <div
                          className="duo-node-popover"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="duo-popover-header">
                            <span className="duo-popover-unit-tag">
                              Unit {unitIdx + 1} • Lesson {nodeIdx + 1}
                            </span>
                            {completed && (
                              <span className="duo-popover-status done">Completed</span>
                            )}
                          </div>
                          <h4>{fullTitle}</h4>
                          {subtitle && <p className="duo-popover-desc">{subtitle}</p>}

                          {sampleJp && (
                            <div className="duo-popover-sample">
                              <span>{sampleJp}</span>
                              <button
                                type="button"
                                className="duo-sample-audio-btn"
                                onClick={() => speakJapanese(sampleJp)}
                                title="Listen to sample"
                                aria-label="Listen to sample sentence"
                              >
                                <AiOutlineSound size={15} />
                              </button>
                            </div>
                          )}

                          <div className="duo-popover-actions">
                            {unlocked ? (
                              <Link
                                to={`/learn/${level.toLowerCase()}/${lessonId}`}
                                className="duo-popover-cta"
                              >
                                <span>{completed ? 'Practice Again' : 'Start Lesson'}</span>
                                <AiOutlineArrowRight size={16} />
                              </Link>
                            ) : !levelIsUnlocked ? (
                              <div className="duo-popover-locked-msg">
                                <AiOutlineLock size={15} />
                                <span>
                                  Pass the JLPT {level === 'N3' ? 'N4' : 'N5'} Capstone Exam (80%+) to unlock {level}.
                                </span>
                              </div>
                            ) : (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <div className="duo-popover-locked-msg">
                                  <AiOutlineLock size={15} />
                                  <span>
                                    {prevLessonTitle
                                      ? `Complete "${prevLessonTitle}" (70%+) to unlock.`
                                      : `Complete the prerequisite lesson in Unit ${unitIdx + 1} to unlock.`}
                                  </span>
                                </div>
                                <Link
                                  to={`/learn/${level.toLowerCase()}/${lessonId}?mode=skip`}
                                  className="duo-popover-cta"
                                >
                                  <span>Take Skip Exam (80%+)</span>
                                  <AiOutlineArrowRight size={16} />
                                </Link>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Unit Milestone Trophy Node */}
                <div className="duo-unit-finish-milestone">
                  <div className={`duo-milestone-circle ${pct === 100 ? 'completed' : ''}`}>
                    <AiOutlineTrophy size={22} />
                  </div>
                  <span>Unit {unitIdx + 1} Checkpoint</span>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
