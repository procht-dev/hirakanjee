import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AiOutlineTrophy,
  AiOutlineCheckCircle,
  AiOutlineArrowRight,
  AiOutlineThunderbolt,
  AiOutlineRead,
  AiOutlineSound,
  AiOutlineEdit,
  AiOutlineBulb,
} from 'react-icons/ai';
import './JlptDomainReadiness.css';

export default function JlptDomainReadiness({
  stats = {},
  lessonProgress = {},
  targetLevel = 'N5',
}) {
  // Calculate domain readiness scores (0 to 100)
  const domainScores = useMemo(() => {
    const lp = lessonProgress || {};

    // 1. Grammar & Syntax Domain
    const grammarLessons = [
      'basic-structure', 'japanese-pronouns', 'directions-vocabulary',
      'question-words', 'frequency-words', 'demonstratives-kore-sore-are',
      'contrast-but-words', 'choice-or-words', 'verb-movement',
      'verb-arimasu-imasu', 'verb-40-masu', 'verb-give-receive',
      'verb-tai-form', 'verb-te-form', 'verb-plain-forms',
    ];
    const completedGrammar = grammarLessons.filter((id) => lp[id]?.completed).length;
    const grammarScore = Math.min(100, Math.round((completedGrammar / grammarLessons.length) * 100));

    // 2. Kanji & Script Domain
    // Based on total characters tracked in database and srs tiers
    const totalChars = stats.totalTracked || 0;
    const burnedOrMaster = (stats.master || 0) + (stats.burned || 0);
    const kanjiScore = Math.min(100, Math.round((Math.min(totalChars, 100) * 0.5) + (Math.min(burnedOrMaster, 50) * 1.0)));

    // 3. Particles & Connectors Domain
    const particleLessons = [
      'part-wa-ga', 'part-essential-15', 'part-de-vs-ni',
      'part-ni-vs-to-aimasu', 'part-made-vs-made-ni',
    ];
    const completedParticles = particleLessons.filter((id) => lp[id]?.completed).length;
    const particleScore = Math.min(100, Math.round((completedParticles / particleLessons.length) * 100));

    // 4. Vocabulary & Expressions Domain
    const vocabLessons = [
      'vocab-802-core', 'vocab-family', 'vocab-seasons-weather',
      'numbers-1-100000', 'telling-time', 'calendar-dates',
      'adj-list', 'adj-degree-words',
    ];
    const completedVocab = vocabLessons.filter((id) => lp[id]?.completed).length;
    const vocabScore = Math.min(100, Math.round((completedVocab / vocabLessons.length) * 100));

    // 5. Listening Comprehension Domain
    const listeningLessons = ['listening-n5-mastery'];
    const completedListening = listeningLessons.filter((id) => lp[id]?.completed).length;
    // factor in quiz accuracy if available
    const baseListening = completedListening > 0 ? 85 : 0;
    const listeningScore = Math.min(100, baseListening + Math.round((stats.accuracy || 0) * 0.15));

    return [
      {
        id: 'grammar',
        name: 'Grammar & Syntax',
        score: grammarScore,
        icon: AiOutlineRead,
        color: '#3b82f6',
        desc: `${completedGrammar}/${grammarLessons.length} core grammar patterns completed`,
        recommendation: completedGrammar < 3 ? 'Start Basic Structure & Pronouns' : 'Review Plain Form & Te-form',
        recLink: '/learn/n5/basic-structure',
      },
      {
        id: 'kanji',
        name: 'Kanji & Script Literacy',
        score: kanjiScore,
        icon: AiOutlineEdit,
        color: '#ea580c',
        desc: `${totalChars} characters tracked, ${stats.burned || 0} burned`,
        recommendation: totalChars < 46 ? 'Practice Gojuon Hiragana & Katakana' : 'Master N5 Kanji radicals',
        recLink: '/learn/hiragana',
      },
      {
        id: 'particles',
        name: 'Particles & Logic',
        score: particleScore,
        icon: AiOutlineThunderbolt,
        color: '#8b5cf6',
        desc: `${completedParticles}/${particleLessons.length} particle lessons completed`,
        recommendation: completedParticles < 1 ? 'Study Subject vs Topic (は vs が)' : 'Master De vs Ni in context',
        recLink: '/learn/n5/part-wa-ga',
      },
      {
        id: 'vocab',
        name: 'Vocabulary & Descriptors',
        score: vocabScore,
        icon: AiOutlineTrophy,
        color: '#10b981',
        desc: `${completedVocab}/${vocabLessons.length} vocabulary & number sets completed`,
        recommendation: completedVocab < 2 ? 'Study Numbers & Telling Time' : 'Explore Core 802 Vocabulary',
        recLink: '/learn/n5/numbers-1-100000',
      },
      {
        id: 'listening',
        name: 'Listening & Audio Comprehension',
        score: listeningScore,
        icon: AiOutlineSound,
        color: '#06b6d4',
        desc: completedListening > 0 ? 'Completed Listening Lab' : 'Listening lab pending',
        recommendation: 'Train listening with native dialogues & Te-form tasks',
        recLink: '/learn/n5/listening-n5-mastery',
      },
    ];
  }, [lessonProgress, stats]);

  // Overall Composite Score
  const overallReadiness = useMemo(() => {
    const sum = domainScores.reduce((acc, d) => acc + d.score, 0);
    return Math.round(sum / domainScores.length);
  }, [domainScores]);

  // Weakest domain for smart recommendation
  const weakestDomain = useMemo(() => {
    return [...domainScores].sort((a, b) => a.score - b.score)[0];
  }, [domainScores]);

  // Radar polygon points calculation (5 axes)
  const radarPoints = useMemo(() => {
    const center = 110;
    const radius = 80;
    const angleStep = (Math.PI * 2) / 5;

    // Background web polygons (25%, 50%, 75%, 100%)
    const webs = [0.25, 0.5, 0.75, 1.0].map((scale) => {
      return Array.from({ length: 5 })
        .map((_, i) => {
          const angle = i * angleStep - Math.PI / 2;
          const x = center + Math.cos(angle) * (radius * scale);
          const y = center + Math.sin(angle) * (radius * scale);
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');
    });

    // Learner data polygon
    const dataPoints = domainScores
      .map((d, i) => {
        const val = Math.max(0.12, d.score / 100);
        const angle = i * angleStep - Math.PI / 2;
        const x = center + Math.cos(angle) * (radius * val);
        const y = center + Math.sin(angle) * (radius * val);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

    return { webs, dataPoints, center, radius, angleStep };
  }, [domainScores]);

  return (
    <div className="jlpt-readiness-card">
      <div className="readiness-header">
        <div>
          <h2>Dynamic JLPT {targetLevel} Domain Readiness</h2>
          <p className="readiness-sub">
            Real-time readiness radar synthesized across grammar mastery, kanji literacy, vocabulary, and audio labs.
          </p>
        </div>

        <div className="overall-readiness-pill">
          <span className="readiness-percent">{overallReadiness}%</span>
          <span className="readiness-label">Exam Readiness</span>
        </div>
      </div>

      <div className="readiness-body">
        {/* Radar Spider Chart */}
        <div className="radar-chart-wrapper">
          <svg viewBox="0 0 220 220" className="radar-svg" aria-label="JLPT Domain Radar Chart">
            {/* Background Grid Webs */}
            {radarPoints.webs.map((pts, idx) => (
              <polygon key={idx} points={pts} className="radar-web" />
            ))}

            {/* Axis Rays */}
            {Array.from({ length: 5 }).map((_, i) => {
              const angle = i * radarPoints.angleStep - Math.PI / 2;
              const x2 = radarPoints.center + Math.cos(angle) * radarPoints.radius;
              const y2 = radarPoints.center + Math.sin(angle) * radarPoints.radius;
              return (
                <line
                  key={i}
                  x1={radarPoints.center}
                  y1={radarPoints.center}
                  x2={x2}
                  y2={y2}
                  className="radar-axis"
                />
              );
            })}

            {/* Learner Data Area */}
            <polygon points={radarPoints.dataPoints} className="radar-data-area" />

            {/* Data Vertex Dots */}
            {domainScores.map((d, i) => {
              const val = Math.max(0.12, d.score / 100);
              const angle = i * radarPoints.angleStep - Math.PI / 2;
              const cx = radarPoints.center + Math.cos(angle) * (radarPoints.radius * val);
              const cy = radarPoints.center + Math.sin(angle) * (radarPoints.radius * val);
              return (
                <circle
                  key={d.id}
                  cx={cx}
                  cy={cy}
                  r="4"
                  className="radar-data-dot"
                  fill={d.color}
                />
              );
            })}
          </svg>
        </div>

        {/* Domain Metrics Cards */}
        <div className="domain-metrics-list">
          {domainScores.map((domain) => {
            const Icon = domain.icon;
            return (
              <div key={domain.id} className="domain-item-row">
                <div className="domain-item-top">
                  <div className="domain-title-group">
                    <span className="domain-icon-bullet" style={{ color: domain.color }}>
                      <Icon size={16} />
                    </span>
                    <span className="domain-name">{domain.name}</span>
                  </div>
                  <span className="domain-score-tag" style={{ color: domain.color }}>
                    {domain.score}%
                  </span>
                </div>

                <div className="domain-bar-track">
                  <div
                    className="domain-bar-fill"
                    style={{ width: `${domain.score}%`, backgroundColor: domain.color }}
                  />
                </div>
                <div className="domain-item-sub">{domain.desc}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dynamic Recommendation Box */}
      {weakestDomain && (
        <div className="readiness-rec-box">
          <div className="rec-icon-col">
            <AiOutlineBulb size={22} className="rec-bulb-icon" />
          </div>
          <div className="rec-text-col">
            <h4>Recommended Next Focus: {weakestDomain.name} ({weakestDomain.score}%)</h4>
            <p>
              To balance your JLPT {targetLevel} proficiency, prioritize: <strong>{weakestDomain.recommendation}</strong>.
            </p>
          </div>
          <Link to={weakestDomain.recLink} className="rec-action-btn">
            Study Now <AiOutlineArrowRight size={14} />
          </Link>
        </div>
      )}
    </div>
  );
}
