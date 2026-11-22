import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AiOutlineFire,
  AiOutlineThunderbolt,
  AiOutlineCheckCircle,
  AiOutlineArrowRight,
} from 'react-icons/ai';
import ActivityHeatmap from '../components/analytics/ActivityHeatmap';
import JlptDomainReadiness from '../components/analytics/JlptDomainReadiness';
import { getMistakeBank } from '../utils/mistakeBank';
import { getStoredProgression } from '../utils/progression';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalTracked: 0,
    apprentice: 0,
    guru: 0,
    master: 0,
    burned: 0,
    totalReviews: 0,
    accuracy: 0,
    dueReviews: 0,
    currentStreak: 0,
  });
  const [history, setHistory] = useState([]);
  const [weakChars, setWeakChars] = useState([]);
  const [srsQueue, setSrsQueue] = useState([]);
  const [lessonProgress, setLessonProgress] = useState({});
  const [mistakes, setMistakes] = useState(() => getMistakeBank());
  const [progVer, setProgVer] = useState(0);
  const [loadError, setLoadError] = useState(false);

  const progData = useMemo(() => getStoredProgression(), [progVer]);

  const loadDashboardData = () => {
    setProgVer((v) => v + 1);
    setLoadError(false);
    if (window.db) {
      window.db.getStats().then((s) => { if (s) setStats(s); }).catch(() => setLoadError(true));
      window.db.getStreakHistory().then((h) => setHistory(h || [])).catch(() => {});
      window.db.getWeakCharacters(8).then((w) => setWeakChars(w || [])).catch(() => {});
      window.db.getSRSQueue(5).then((q) => setSrsQueue(q || [])).catch(() => {});
      if (window.db.getLessonProgress) {
        window.db.getLessonProgress().then((lp) => setLessonProgress(lp || {})).catch(() => {});
      }
    } else {
      setStats({
        totalTracked: 0,
        apprentice: 0,
        guru: 0,
        master: 0,
        burned: 0,
        totalReviews: 0,
        accuracy: 0,
        dueReviews: 0,
        currentStreak: 0,
      });
      setHistory([]);
      setWeakChars([]);
      setSrsQueue([]);
      setLessonProgress({});
    }
    setMistakes(getMistakeBank());
  };

  useEffect(() => {
    loadDashboardData();
    window.addEventListener('progressionUpdated', loadDashboardData);
    window.addEventListener('hirakanjee_global_reset', loadDashboardData);
    window.addEventListener('hirakanjee_mistake_bank_updated', loadDashboardData);
    return () => {
      window.removeEventListener('progressionUpdated', loadDashboardData);
      window.removeEventListener('hirakanjee_global_reset', loadDashboardData);
      window.removeEventListener('hirakanjee_mistake_bank_updated', loadDashboardData);
    };
  }, []);

  return (
    <div className="page-content dashboard-container">
      {/* Hero Streak & Due Card */}
      <div className="dashboard-hero">
        <div className="dashboard-hero-content">
          <div className="dashboard-streak-pill">
            <AiOutlineFire size={18} />
            <span>{stats.currentStreak} Day Study Streak</span>
          </div>
          <h1>Learning Command Center</h1>
          <p>
            {stats.dueReviews > 0
              ? `You have ${stats.dueReviews} character${stats.dueReviews > 1 ? 's' : ''} due for review right now.`
              : 'All caught up on reviews! Excellent consistency.'}
          </p>
        </div>

        <div className="dashboard-hero-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => window.dispatchEvent(new CustomEvent('hirakanjee_open_unified_review'))}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
          >
            <AiOutlineThunderbolt size={18} />
            <span>Multi-Modal SRS Review</span>
          </button>
          {srsQueue.length > 0 ? (
            <Link
              to={`/learn/practice/${srsQueue[0].script}/${encodeURIComponent(srsQueue[0].char)}?from=dashboard`}
              state={{ from: 'dashboard' }}
              className="srs-due-badge"
            >
              <AiOutlineCheckCircle size={18} />
              <span>Canvas Review ({stats.dueReviews} Due)</span>
            </Link>
          ) : (
            <Link to="/learn/hiragana" className="srs-due-badge">
              <AiOutlineArrowRight size={18} />
              <span>Free Practice</span>
            </Link>
          )}
        </div>
      </div>

      {/* Ghost Reviews Card (Mistake Bank) */}
      {loadError && (
        <div className="dashboard-section-card" role="status" style={{ borderColor: 'rgba(239, 68, 68, 0.35)' }}>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            Unable to load live SQLite database statistics right now. Local curriculum progress remains available.
          </p>
        </div>
      )}
      {mistakes.length > 0 && (
        <div
          className="dashboard-section-card"
          style={{
            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.08), rgba(234, 88, 12, 0.06))',
            borderColor: 'rgba(139, 92, 246, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <AiOutlineThunderbolt size={20} style={{ color: 'var(--brand-primary, #ea580c)' }} />
              <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-primary)' }}>
                Mistake Review Queue ({mistakes.length} Weak Points)
              </h3>
            </div>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              Questions you recently missed have been automatically queued. Drill them now to clear them from your Mistake Bank!
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => window.dispatchEvent(new CustomEvent('hirakanjee_open_unified_review'))}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
          >
            <span>Clear Mistakes</span>
            <AiOutlineArrowRight size={14} />
          </button>
        </div>
      )}

      {/* SRS Stages Grid */}
      <div className="srs-stages-grid">
        <div className="stage-card apprentice">
          <span className="stage-title">Apprentice</span>
          <span className="stage-count">{stats.apprentice}</span>
          <span className="stage-desc">Stages 1–3 • Review in 4h to 1d</span>
        </div>
        <div className="stage-card guru">
          <span className="stage-title">Guru</span>
          <span className="stage-count">{stats.guru}</span>
          <span className="stage-desc">Stages 4–5 • Review in 3d to 1w</span>
        </div>
        <div className="stage-card master">
          <span className="stage-title">Master</span>
          <span className="stage-count">{stats.master}</span>
          <span className="stage-desc">Stages 6–7 • Review in 2w to 1mo</span>
        </div>
        <div className="stage-card burned">
          <span className="stage-title">Burned</span>
          <span className="stage-count">{stats.burned}</span>
          <span className="stage-desc">Stage 8 • Mastered permanently</span>
        </div>
      </div>

      {/* Dynamic JLPT Domain Readiness Radar */}
      <JlptDomainReadiness
        stats={stats}
        lessonProgress={lessonProgress}
        progressionLessons={progData?.lessons || {}}
        targetLevel="N5"
      />

      {/* Practice Activity Heatmap */}
      <div className="dashboard-section-card">
        <h2>Practice Activity (Last 16 Weeks)</h2>
        <ActivityHeatmap history={history} />
      </div>

      {/* Weak Characters / Needs Attention */}
      {weakChars.length > 0 && (
        <div className="dashboard-section-card">
          <h2>Focus Areas (Needs Practice)</h2>
          <div className="weak-chars-grid">
            {weakChars.map((item) => (
              <div key={`${item.script}-${item.char}`} className="weak-char-card">
                <span className="weak-char-symbol">{item.char}</span>
                <span className="weak-char-score">
                  {item.accuracy}% ({item.total_reviews} reviews)
                </span>
                <Link
                  to={`/learn/practice/${item.script}/${encodeURIComponent(item.char)}?from=dashboard`}
                  state={{ from: 'dashboard' }}
                  className="weak-char-link"
                >
                  Practice
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

