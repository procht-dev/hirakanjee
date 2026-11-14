import React from 'react';
import { Link } from 'react-router-dom';
import {
  AiOutlineCheckCircle,
  AiOutlineLock,
  AiOutlinePlayCircle,
  AiOutlineArrowRight,
  AiOutlineTrophy,
} from 'react-icons/ai';
import { getTracksForLevel } from '../../utils/skillTreeData';
import { isLessonUnlocked, isLessonCompleted } from '../../utils/progression';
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
import './SkillTreeView.css';

export default function SkillTreeView({ level = 'N5', progData = {}, lessonProgress = {} }) {
  const tracks = getTracksForLevel(level);

  // Build lesson lookup map
  const allLessonsMap = React.useMemo(() => {
    const map = {};
    if (level === 'N5') {
      allN5Lessons.forEach((l) => { map[l.id] = l; });
    } else if (level === 'N4') {
      [
        ...n4GrammarLessons,
        ...n4VerbLessons,
        ...n4AdjectiveLessons,
        ...n4KanjiLessons,
        ...n4ListeningLessons,
        ...n4PracticeLessons,
      ].forEach((l) => { map[l.id] = l; });
    } else if (level === 'N3') {
      [
        ...n3GrammarLessons,
        ...n3KanjiVideoLessons,
        ...n3DrillLessons,
        ...n3StrategyLessons,
      ].forEach((l) => { map[l.id] = l; });
    }
    return map;
  }, [level]);

  return (
    <div className="skill-tree-container">
      <div className="skill-tree-intro">
        <div className="skill-tree-intro-text">
          <h3>Parallel Thematic Tracks ({level})</h3>
          <p>
            Learn in your own preferred order! Clear the foundation basics to unlock all grammar, verb, adjective, particle, and vocabulary tracks simultaneously.
          </p>
        </div>
      </div>

      <div className="skill-tracks-grid">
        {tracks.map((track) => {
          const totalInTrack = track.lessonIds.length;
          const completedInTrack = track.lessonIds.filter((id) =>
            isLessonCompleted(id, progData)
          ).length;
          const trackPercent = totalInTrack > 0 ? Math.round((completedInTrack / totalInTrack) * 100) : 0;

          return (
            <div
              key={track.id}
              className="skill-track-card"
              style={{ '--track-accent': track.color }}
            >
              <div className="skill-track-header">
                <div className="track-icon-wrapper">
                  <span className="track-icon">{track.icon}</span>
                </div>
                <div className="track-info">
                  <div className="track-title-row">
                    <h4>{track.name}</h4>
                    <span className="track-count-badge">
                      {completedInTrack}/{totalInTrack}
                    </span>
                  </div>
                  <p className="track-desc">{track.description}</p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="track-progress-bar">
                <div
                  className="track-progress-fill"
                  style={{ width: `${trackPercent}%`, backgroundColor: track.color }}
                />
              </div>

              {/* Nodes Stream */}
              <div className="skill-nodes-list">
                {track.lessonIds.map((lessonId, index) => {
                  const lesson = allLessonsMap[lessonId] || {
                    id: lessonId,
                    shortTitle: lessonId.replace(/-/g, ' '),
                    number: index + 1,
                  };
                  const unlocked = isLessonUnlocked(lessonId, level, progData);
                  const completed = isLessonCompleted(lessonId, progData);
                  const isCurrent = unlocked && !completed;

                  return (
                    <div
                      key={lessonId}
                      className={`skill-node-row ${
                        completed ? 'completed' : isCurrent ? 'current' : 'locked'
                      }`}
                    >
                      <div className="node-connector-col">
                        <div
                          className={`node-status-dot ${
                            completed ? 'completed' : isCurrent ? 'current' : 'locked'
                          }`}
                        >
                          {completed ? (
                            <AiOutlineCheckCircle size={14} />
                          ) : isCurrent ? (
                            <span className="dot-pulse" />
                          ) : (
                            <AiOutlineLock size={12} />
                          )}
                        </div>
                        {index < track.lessonIds.length - 1 && <div className="node-line" />}
                      </div>

                      <div className="node-card-body">
                        <div className="node-main-info">
                          <span className="node-lesson-num">Step {index + 1}</span>
                          <span className="node-title">{lesson.shortTitle || lesson.title}</span>
                        </div>

                        <div className="node-action-wrap">
                          {unlocked ? (
                            <Link
                              to={`/learn/${level.toLowerCase()}/${lessonId}`}
                              className={`node-btn ${completed ? 'btn-review' : 'btn-start'}`}
                            >
                              {completed ? 'Review' : 'Start'}
                              <AiOutlineArrowRight size={12} />
                            </Link>
                          ) : (
                            <span className="node-locked-label">
                              <AiOutlineLock size={12} /> Locked
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
