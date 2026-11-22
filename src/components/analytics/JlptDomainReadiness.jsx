import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AiOutlineTrophy,
  AiOutlineArrowRight,
  AiOutlineThunderbolt,
  AiOutlineRead,
  AiOutlineSound,
  AiOutlineEdit,
  AiOutlineBulb,
} from 'react-icons/ai';
import './JlptDomainReadiness.css';

const LEVEL_DOMAIN_BLUEPRINTS = {
  N5: {
    grammar: [
      'basic-structure', 'japanese-pronouns', 'directions-vocabulary',
      'question-words', 'frequency-words', 'demonstratives-kore-sore-are',
      'contrast-but-words', 'choice-or-words', 'verb-movement',
      'verb-arimasu-imasu', 'verb-40-masu', 'verb-give-receive',
      'verb-tai-form', 'verb-te-form', 'verb-plain-forms',
    ],
    particles: [
      'part-wa-ga', 'part-essential-15', 'part-de-vs-ni',
      'part-ni-vs-to-aimasu', 'part-made-vs-made-ni',
    ],
    vocab: [
      'vocab-802-core', 'vocab-family', 'vocab-seasons-weather',
      'numbers-1-100000', 'telling-time', 'calendar-dates',
      'adj-list', 'adj-degree-words',
    ],
    listening: ['listening-n5-mastery'],
    grammarRec: ['Start Basic Structure & Pronouns', 'Review Plain Form & Te-form', '/learn/n5/basic-structure'],
    particleLabel: 'Particles & Logic',
    particleRec: ['Study Subject vs Topic (は vs が)', 'Master De vs Ni in context', '/learn/n5/part-wa-ga'],
    vocabLabel: 'Vocabulary & Descriptors',
    vocabRec: ['Study Numbers & Telling Time', 'Explore Core 802 Vocabulary', '/learn/n5/numbers-1-100000'],
    listeningRec: ['Train listening with native dialogues & Te-form tasks', '/learn/n5/listening-n5-mastery'],
    kanjiLesson: 'kanji-n5-mastery',
    kanjiLink: '/learn/hiragana',
    kanjiThreshold: 46,
    kanjiRecLow: 'Practice Hiragana & Katakana (71 each)',
    kanjiRecHigh: 'Master N5 Kanji radicals',
  },
  N4: {
    grammar: [
      'te-agemasu-moraimasu-kuremasu', 'n-desu', 'node-nde', 'noni', 'mou-mada',
      'have-to-obligation', 'hazu', 'appearance-forms', 'purpose-forms',
      'tara-conditional', 'ba-conditional', 'to-conditional', 'nara-conditional',
      'passive-ukemi', 'causative-shieki', 'keigo-polite',
    ],
    particles: [
      'koso-particle', 'n4-node-cause', 'n4-dake-shika-mo',
      'n4-noni-contrast', 'n4-ka-dou-ka-uncertainty', 'n4-to-omoimasu-opinions',
    ],
    vocab: [
      'potential-form', 'volitional-form', 'verb-plus-verb',
      'transitive-intransitive', 'verbs-346-plain-forms', 'adjectives-n4-120',
    ],
    listening: [
      'n4-listening-01-10', 'n4-listening-11-20', 'n4-listening-21-30',
      'n4-listening-31-40', 'n4-listening-41-50',
    ],
    grammarRec: ['Practice Te-agemasu & N-desu', 'Master Passive, Causative & Conditionals', '/learn/n4/tara-conditional'],
    particleLabel: 'Clauses & Connectors',
    particleRec: ['Study Node, Noni & Dake/Shika', 'Drill Complex N4 Clause Connectors', '/learn/n4/n4-dake-shika-mo'],
    vocabLabel: 'Verbs & N4 Adjectives',
    vocabRec: ['Practice Potential & Volitional Forms', 'Drill 346 Verbs & 120 N4 Adjectives', '/learn/n4/potential-form'],
    listeningRec: ['Complete JLPT N4 Conversational Listening 01-50', '/learn/n4/n4-listening-01-10'],
    kanjiLessons: ['n4-kanji-quiz-100', 'n4-kanji-quiz-150-mobile', 'n4-kanji-quiz-34-days-email', 'n4-kanji-videos-flashcards-youtube'],
    kanjiLink: '/learn/kanji',
    kanjiThreshold: 96,
    kanjiRecLow: 'Finish N5 Kanji prerequisites',
    kanjiRecHigh: 'Review 157 N4 Kanji quizzes & readings',
  },
  N3: {
    grammar: [
      'n3-grammar-time-opportunity', 'n3-grammar-cause-consequence',
      'n3-grammar-substitution-contrast', 'n3-grammar-tendencies-impressions',
      'n3-grammar-limitation-emphasis', 'n3-grammar-nominalization-rules',
      'n3-grammar-degree-extent', 'n3-grammar-topic-reference',
    ],
    particles: [
      'n3-grammar-wake-family', 'n3-grammar-obligation-imperative',
      'n3-grammar-expectation-belief', 'n3-grammar-passive-causative',
      'n3-grammar-moment-and-state', 'n3-grammar-change-and-habit',
      'n3-grammar-scope-and-inclusion', 'n3-grammar-concession-and-despite',
    ],
    vocab: [
      'n3-grammar-drills-set-a', 'n3-grammar-drills-set-b',
      'n3-grammar-drills-set-c', 'n3-grammar-drills-set-d',
    ],
    listening: ['n3-study-plan-timeline'],
    grammarRec: ['Start N3 Time, Cause & Contrast Patterns', 'Review Nominalization & Degree Extent', '/learn/n3/n3-grammar-time-opportunity'],
    particleLabel: 'Modal & Nuance Patterns',
    particleRec: ['Study Wake Family & Obligation Nuances', 'Drill Concession & Expectation Clauses', '/learn/n3/n3-grammar-wake-family'],
    vocabLabel: 'Grammar Drills & Sets',
    vocabRec: ['Complete N3 Grammar Drill Set A', 'Finish Problem Sets C & D', '/learn/n3/n3-grammar-drills-set-a'],
    listeningRec: ['Follow N3 Study Plan & Capstone Prep', '/learn/n3/n3-study-plan-timeline'],
    kanjiLessons: [
      'n3-kanji-quiz-vol1-youtube', 'n3-kanji-quiz-vol2-youtube',
      'n3-kanji-quiz-vol3-youtube', 'n3-kanji-quiz-vol4-youtube',
      'n3-kanji-150-speed-challenge-youtube',
    ],
    kanjiLink: '/learn/n3/n3-kanji-quiz-vol1-youtube',
    kanjiThreshold: 180,
    kanjiRecLow: 'Build N5/N4 foundation toward N3 Kanji',
    kanjiRecHigh: 'Tackle N3 Kanji Speed Challenge',
  },
};

export default function JlptDomainReadiness({
  stats = {},
  lessonProgress = {},
  progressionLessons = {},
  targetLevel = 'N5',
}) {
  // Calculate domain readiness scores (0 to 100) tailored to the selected JLPT level
  const domainScores = useMemo(() => {
    const lp = lessonProgress || {};
    const prog = progressionLessons || {};
    const blueprint = LEVEL_DOMAIN_BLUEPRINTS[targetLevel] || LEVEL_DOMAIN_BLUEPRINTS.N5;

    const isDone = (id) => Boolean(lp[id]?.completed || lp[`${targetLevel}-${id}`]?.completed || prog[id]?.completed);
    const countDone = (ids) => ids.filter(isDone).length;

    // 1. Grammar & Syntax Domain
    const completedGrammar = countDone(blueprint.grammar);
    const grammarScore = Math.min(100, Math.round((completedGrammar / blueprint.grammar.length) * 100));

    // 2. Kanji & Script Domain
    const totalChars = stats.totalTracked || 0;
    const burnedOrMaster = (stats.master || 0) + (stats.burned || 0);
    const charRatioScore = Math.min(100, Math.round((Math.min(totalChars, 100) * 0.5) + (Math.min(burnedOrMaster, 50) * 1.0)));
    const kanjiLessonIds = blueprint.kanjiLessons || (blueprint.kanjiLesson ? [blueprint.kanjiLesson] : []);
    const completedKanjiLessons = countDone(kanjiLessonIds);
    const kanjiLessonScore = kanjiLessonIds.length ? Math.round((completedKanjiLessons / kanjiLessonIds.length) * 100) : 0;
    const kanjiScore = targetLevel === 'N5'
      ? charRatioScore
      : Math.min(100, Math.round(kanjiLessonScore * 0.65 + charRatioScore * 0.35));

    // 3. Particles / Clauses / Modals Domain
    const completedParticles = countDone(blueprint.particles);
    const particleScore = Math.min(100, Math.round((completedParticles / blueprint.particles.length) * 100));

    // 4. Vocabulary / Verbs / Drills Domain
    const completedVocab = countDone(blueprint.vocab);
    const vocabScore = Math.min(100, Math.round((completedVocab / blueprint.vocab.length) * 100));

    // 5. Listening & Comprehension / Strategy Domain
    const completedListening = countDone(blueprint.listening);
    const listeningPct = blueprint.listening.length ? (completedListening / blueprint.listening.length) : 0;
    const baseListening = Math.round(listeningPct * 85);
    const listeningScore = Math.min(100, baseListening + (listeningPct > 0 ? Math.round((stats.accuracy || 0) * 0.15) : 0));

    return [
      {
        id: 'grammar',
        name: 'Grammar & Syntax',
        score: grammarScore,
        icon: AiOutlineRead,
        color: '#4f46e5',
        desc: `${completedGrammar}/${blueprint.grammar.length} core ${targetLevel} grammar patterns completed`,
        recommendation: completedGrammar < 3 ? blueprint.grammarRec[0] : blueprint.grammarRec[1],
        recLink: blueprint.grammarRec[2],
      },
      {
        id: 'kanji',
        name: 'Kanji & Script Literacy',
        score: kanjiScore,
        icon: AiOutlineEdit,
        color: '#ea580c',
        desc: targetLevel === 'N5'
          ? `${totalChars} characters tracked, ${stats.burned || 0} burned`
          : `${completedKanjiLessons}/${kanjiLessonIds.length} ${targetLevel} kanji modules, ${totalChars} chars tracked`,
        recommendation: totalChars < blueprint.kanjiThreshold ? blueprint.kanjiRecLow : blueprint.kanjiRecHigh,
        recLink:
          targetLevel === 'N5' && totalChars >= blueprint.kanjiThreshold
            ? '/learn/kanji'
            : blueprint.kanjiLink,
      },
      {
        id: 'particles',
        name: blueprint.particleLabel,
        score: particleScore,
        icon: AiOutlineThunderbolt,
        color: '#8b5cf6',
        desc: `${completedParticles}/${blueprint.particles.length} ${targetLevel} modules completed`,
        recommendation: completedParticles < 1 ? blueprint.particleRec[0] : blueprint.particleRec[1],
        recLink: blueprint.particleRec[2],
      },
      {
        id: 'vocab',
        name: blueprint.vocabLabel,
        score: vocabScore,
        icon: AiOutlineTrophy,
        color: '#10b981',
        desc: `${completedVocab}/${blueprint.vocab.length} ${targetLevel} modules completed`,
        recommendation: completedVocab < 2 ? blueprint.vocabRec[0] : blueprint.vocabRec[1],
        recLink: blueprint.vocabRec[2],
      },
      {
        id: 'listening',
        name: targetLevel === 'N3' ? 'Strategy & Readiness' : 'Listening & Audio Comprehension',
        score: listeningScore,
        icon: AiOutlineSound,
        color: '#06b6d4',
        desc: `${completedListening}/${blueprint.listening.length} ${targetLevel} modules completed`,
        recommendation: blueprint.listeningRec[0],
        recLink: blueprint.listeningRec[1],
      },
    ];
  }, [lessonProgress, progressionLessons, stats, targetLevel]);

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
