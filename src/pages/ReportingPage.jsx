import React, { useState, useEffect } from 'react';
import JlptDomainReadiness from '../components/analytics/JlptDomainReadiness';

export default function ReportingPage() {
  const [stats, setStats] = useState(null);
  const [lessonProgress, setLessonProgress] = useState({});

  useEffect(() => {
    const fetchReportingStats = () => {
      if (window.db?.getStats) {
        window.db.getStats().then(setStats).catch(() => {});
      } else {
        setStats(null);
      }
      if (window.db?.getLessonProgress) {
        window.db.getLessonProgress().then((lp) => setLessonProgress(lp || {})).catch(() => {});
      }
    };
    fetchReportingStats();
    window.addEventListener('hirakanjee_global_reset', fetchReportingStats);
    return () => window.removeEventListener('hirakanjee_global_reset', fetchReportingStats);
  }, []);

  return (
    <div className="page-content">
      <h1>Performance & Mastery Reporting</h1>
      <p>Review comprehensive statistics on your Japanese handwriting performance, JLPT domain readiness, and review consistency.</p>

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

          <JlptDomainReadiness stats={stats} lessonProgress={lessonProgress} targetLevel="N5" />
        </>
      )}
    </div>
  );
}

