import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AiOutlineBook,
  AiOutlineLock,
  AiOutlineCheckCircle,
  AiOutlineBranches,
} from 'react-icons/ai';
import SkillTreeView from '../components/lesson/SkillTreeView';
import {
  getStoredProgression,
  isLevelUnlocked,
  getLevelCompletionStats,
} from '../utils/progression';

export default function SkillTreePage() {
  const [lessonProgress, setLessonProgress] = useState({});
  const [activeLevel, setActiveLevel] = useState('N5');
  const [progressionVer, setProgressionVer] = useState(0);

  const progData = useMemo(() => getStoredProgression(), [progressionVer]);

  const refreshProgress = () => {
    setProgressionVer((v) => v + 1);
    if (window.db?.getLessonProgress) {
      window.db
        .getLessonProgress()
        .then((res) => setLessonProgress(res || {}))
        .catch(() => {});
    } else {
      setLessonProgress({});
    }
  };

  useEffect(() => {
    refreshProgress();
    window.addEventListener('hirakanjee_global_reset', refreshProgress);
    window.addEventListener('hirakanjee_progression_updated', refreshProgress);
    window.addEventListener('progressionUpdated', refreshProgress);
    return () => {
      window.removeEventListener('hirakanjee_global_reset', refreshProgress);
      window.removeEventListener('hirakanjee_progression_updated', refreshProgress);
      window.removeEventListener('progressionUpdated', refreshProgress);
    };
  }, []);

  const n5Stats = getLevelCompletionStats('N5', progData);
  const n4Stats = getLevelCompletionStats('N4', progData);
  const n3Stats = getLevelCompletionStats('N3', progData);

  const n4Unlocked = isLevelUnlocked('N4', progData);
  const n3Unlocked = isLevelUnlocked('N3', progData);

  return (
    <div className="page-content">
      {/* Header Banner */}
      <div
        className="learn-page-header"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.78rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--accent-color, #ea580c)',
              marginBottom: '6px',
            }}
          >
            <AiOutlineBranches size={16} />
            <span>Guided Stepping-Stone Path</span>
          </div>
          <h1 style={{ margin: 0 }}>Thematic Skill Tree</h1>
          <p style={{ margin: '4px 0 0' }}>
            Progress through structured JLPT units at your own pace. Click any stepping stone to preview or launch a lesson.
          </p>
        </div>

        <Link
          to="/learn"
          className="btn-secondary"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '12px',
            fontSize: '0.88rem',
            fontWeight: 700,
            textDecoration: 'none',
          }}
        >
          <AiOutlineBook size={17} />
          <span>Curriculum Directory</span>
        </Link>
      </div>

      {/* Level Switcher Tabs */}
      <div
        className="jlpt-level-tabs"
        style={{
          display: 'flex',
          gap: '12px',
          marginBottom: '28px',
          flexWrap: 'wrap',
        }}
      >
        {[
          { lvl: 'N5', label: 'JLPT N5 (Beginner)', stats: n5Stats, unlocked: true },
          { lvl: 'N4', label: 'JLPT N4 (Elementary)', stats: n4Stats, unlocked: n4Unlocked },
          { lvl: 'N3', label: 'JLPT N3 (Intermediate)', stats: n3Stats, unlocked: n3Unlocked },
        ].map((item) => {
          const isActive = activeLevel === item.lvl;
          return (
            <button
              key={item.lvl}
              type="button"
              onClick={() => setActiveLevel(item.lvl)}
              style={{
                flex: '1 1 200px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 18px',
                borderRadius: '14px',
                border: isActive
                  ? '2px solid var(--brand-primary, var(--accent-color, #ea580c))'
                  : '1px solid var(--border-color, #e2e8f0)',
                background: isActive
                  ? 'var(--brand-subtle, rgba(234, 88, 12, 0.08))'
                  : 'var(--bg-card, #ffffff)',
                color: 'var(--text-primary, #0f172a)',
                cursor: 'pointer',
                transition: 'all 0.16s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {!item.unlocked ? (
                  <AiOutlineLock size={18} style={{ color: 'var(--text-muted, #94a3b8)' }} />
                ) : item.stats.percent === 100 ? (
                  <AiOutlineCheckCircle size={18} style={{ color: '#16a34a' }} />
                ) : (
                  <AiOutlineBranches size={18} style={{ color: 'var(--brand-primary, #ea580c)' }} />
                )}
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{item.label}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted, #64748b)' }}>
                    {item.stats.completed}/{item.stats.total} Lessons ({item.stats.percent}%)
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Serpentine Skill Tree View */}
      <SkillTreeView
        level={activeLevel}
        progData={progData}
        lessonProgress={lessonProgress}
      />
    </div>
  );
}

