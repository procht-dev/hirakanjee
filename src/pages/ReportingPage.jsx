import React, { useState, useEffect, useMemo } from 'react';
import JlptDomainReadiness from '../components/analytics/JlptDomainReadiness';
import { getStoredProgression } from '../utils/progression';

const DEFAULT_STATS = {
  totalTracked: 0,
  totalReviews: 0,
  accuracy: 0,
  currentStreak: 0,
  master: 0,
  burned: 0,
};

export default function ReportingPage() {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [lessonProgress, setLessonProgress] = useState({});
  const [selectedLevel, setSelectedLevel] = useState('N5');
  const [progVer, setProgVer] = useState(0);

  const progData = useMemo(() => getStoredProgression(), [progVer]);

  useEffect(() => {
    let active = true;
    const fetchReportingStats = () => {
      setProgVer((v) => v + 1);
      setIsLoading(true);
      setLoadError(false);
      if (window.db?.getStats) {
        window.db
          .getStats()
          .then((res) => {
            if (!active) return;
            setStats(res || DEFAULT_STATS);
            setIsLoading(false);
          })
          .catch(() => {
            if (!active) return;
            setLoadError(true);
            setStats(DEFAULT_STATS);
            setIsLoading(false);
          });
      } else {
        setStats(DEFAULT_STATS);
        setIsLoading(false);
      }
      if (window.db?.getLessonProgress) {
        window.db.getLessonProgress().then((lp) => {
          if (active) setLessonProgress(lp || {});
        }).catch(() => {});
      }
    };
    fetchReportingStats();
    window.addEventListener('progressionUpdated', fetchReportingStats);
    window.addEventListener('hirakanjee_global_reset', fetchReportingStats);
    return () => {
      active = false;
      window.removeEventListener('progressionUpdated', fetchReportingStats);
      window.removeEventListener('hirakanjee_global_reset', fetchReportingStats);
    };
  }, []);

  return (
    <div className="page-content">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1>Performance & Mastery Reporting</h1>
          <p>Review comprehensive statistics on your Japanese handwriting performance, JLPT domain readiness, and review consistency.</p>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }} role="tablist" aria-label="JLPT Level Readiness Filter">
          {['N5', 'N4', 'N3'].map((lvl) => {
            const active = selectedLevel === lvl;
            return (
              <button
                key={lvl}
                type="button"
                role="tab"
                aria-selected={active}
                className={active ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                onClick={() => setSelectedLevel(lvl)}
              >
                JLPT {lvl}
              </button>
            );
          })}
        </div>
      </div>

      {isLoading && !stats ? (
        <div className="surface-card" style={{ marginTop: '24px', textAlign: 'center', padding: '40px 24px' }} role="status">
          Loading mastery statistics...
        </div>
      ) : (
        <>
          {loadError && (
            <div className="surface-card" style={{ marginTop: '24px', borderColor: 'rgba(239, 68, 68, 0.35)' }} role="alert">
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                Could not load database review statistics. Showing locally tracked curriculum readiness below.
              </p>
            </div>
          )}
          {stats && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginTop: '24px' }}>
                <div className="surface-card">
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Total Characters Tracked</span>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px', letterSpacing: '-0.02em' }}>
                    {stats.totalTracked}
                  </div>
                </div>
                <div className="surface-card">
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Total Reviews Completed</span>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--brand-primary)', marginTop: '4px', letterSpacing: '-0.02em' }}>
                    {stats.totalReviews}
                  </div>
                </div>
                <div className="surface-card">
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Overall AI Accuracy</span>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: '#16a34a', marginTop: '4px', letterSpacing: '-0.02em' }}>
                    {stats.accuracy}%
                  </div>
                </div>
                <div className="surface-card">
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Current Study Streak</span>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--brand-primary)', marginTop: '4px', letterSpacing: '-0.02em' }}>
                    {stats.currentStreak} Days
                  </div>
                </div>
              </div>

              <JlptDomainReadiness
                stats={stats}
                lessonProgress={lessonProgress}
                progressionLessons={progData?.lessons || {}}
                targetLevel={selectedLevel}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}

