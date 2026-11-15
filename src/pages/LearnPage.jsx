import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AiOutlineCheckCircle,
  AiOutlineArrowRight,
  AiOutlineTrophy,
  AiOutlineSound,
  AiOutlineLock,
  AiOutlineThunderbolt,
  AiOutlinePlayCircle,
  AiOutlineMessage,
  AiOutlineBranches,
} from 'react-icons/ai';
import { n5Curriculum, n5LevelExamLesson } from '../data/n5/n5Curriculum';
import {
  n4StudyComponents,
  n4GrammarLessons,
  n4VerbLessons,
  n4AdjectiveLessons,
  n4KanjiLessons,
  n4ListeningLessons,
  n4PracticeLessons,
  n4LevelExamLesson,
} from '../data/n4/n4Curriculum';
import {
  n3StudyComponents,
  n3GrammarLessons,
  n3KanjiVideoLessons,
  n3DrillLessons,
  n3StrategyLessons,
  n3LevelExamLesson,
} from '../data/n3/n3Curriculum';
import {
  getStoredProgression,
  isLessonUnlocked,
  isLessonCompleted,
  isLevelUnlocked,
  syncDbLessonProgress,
} from '../utils/progression';
import { speakJapanese } from '../utils/audio';
import { getLessonPreviewExample } from '../utils/lessonPreview';

export default function LearnPage() {
  const [lessonProgress, setLessonProgress] = useState({});
  const [activeLevel, setActiveLevel] = useState('N5');
  const [progressionVer, setProgressionVer] = useState(0);
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'tree'

  const progData = useMemo(() => getStoredProgression(), [progressionVer]);

  const refreshProgress = () => {
    setProgressionVer((v) => v + 1);
    if (window.db?.getLessonProgress) {
      window.db.getLessonProgress().then((prog) => {
        setLessonProgress(prog || {});
      }).catch(() => {});
    } else {
      setLessonProgress({});
    }
  };

  useEffect(() => {
    window.addEventListener('progressionUpdated', refreshProgress);
    window.addEventListener('hirakanjee_global_reset', refreshProgress);
    return () => {
      window.removeEventListener('progressionUpdated', refreshProgress);
      window.removeEventListener('hirakanjee_global_reset', refreshProgress);
    };
  }, []);

  useEffect(() => {
    if (window.db?.getLessonProgress) {
      window.db.getLessonProgress().then((prog) => {
        if (prog) {
          setLessonProgress(prog);
          syncDbLessonProgress(prog);
        }
      }).catch(() => {});
    }
  }, []);

  const completedCount = Object.values(lessonProgress).filter((p) => p.completed).length;

  const jlptLevels = [
    { id: 'N5', label: 'JLPT N5', desc: 'Beginner' },
    { id: 'N4', label: 'JLPT N4', desc: 'Elementary' },
    { id: 'N3', label: 'JLPT N3', desc: 'Intermediate' },
    { id: 'N2', label: 'JLPT N2', desc: 'Pre-Advanced' },
    { id: 'N1', label: 'JLPT N1', desc: 'Advanced' },
  ];

  const placeholderData = {
    N4: {
      title: 'JLPT N4 Curriculum (Elementary / 初級後半)',
      subtitle: 'Advance from beginner basics to conversational fluency. Covers 300 essential Kanji, complex verb inflections (passive, causative, potential), conditional forms (~tara, ~nara), and everyday reading/listening.',
      sections: [
        { title: 'Core Grammar Structures', desc: 'Conjugations including ~te kara, ~temo ii, ~nakereba narimasen, ~sou desu, and plain conditionals.' },
        { title: 'JLPT N4 Kanji (300 Kanji)', desc: 'Fundamental Kanji characters with comprehensive stroke order practice, On-yomi, and Kun-yomi.' },
        { title: 'Honorifics & Social Speech', desc: 'Polite and humble speech fundamentals (Sonkeigo and Kenjougo) for everyday interactions.' },
        { title: 'Conversational Listening', desc: 'Realistic listening comprehension tasks for train stations, restaurants, shopping, and campus life.' },
      ]
    },
    N3: {
      title: 'JLPT N3 Curriculum (Intermediate / 中級)',
      subtitle: 'The gateway to natural Japanese fluency. Bridges everyday communication and formal expression with 650+ Kanji, nuanced sentence connectors, and near-native audio clips.',
      sections: [
        { title: 'Intermediate Grammar Nuances', desc: 'Subtle grammar points including ~wake ga nai, ~ni shite mo, ~ni taishite, and ~wo komete.' },
        { title: 'JLPT N3 Kanji (650 Kanji)', desc: 'Expanded Kanji repertoire covering abstract ideas, media terms, and compound words.' },
        { title: 'Essay & Article Reading', desc: 'Short opinion essays, newspaper columns, and instructional notices with comprehension quizzes.' },
        { title: 'Natural-Speed Listening', desc: 'Authentic multi-speaker dialogues, interviews, and radio programs at standard speaking speed.' },
      ]
    },
    N2: {
      title: 'JLPT N2 Curriculum (Pre-Advanced / 上級手前)',
      subtitle: 'Professional, academic, and business-ready Japanese. Master 1,000+ Kanji, newspaper editorials, business correspondence, and workplace conversations.',
      sections: [
        { title: 'Advanced Grammar & Discourse', desc: 'Formal and literary expressions including ~ni hoka naranai, ~wo keiki ni, and ~bakari ka.' },
        { title: 'JLPT N2 Kanji (1,000 Kanji)', desc: 'High-frequency kanji found in business contracts, editorials, and formal correspondence.' },
        { title: 'Business Japanese & Etiquette', desc: 'Corporate email templates, meeting discussions, client negotiations, and keigo refinement.' },
        { title: 'News & Media Comprehension', desc: 'In-depth news reports, documentary excerpts, and topical panel discussions.' },
      ]
    },
    N1: {
      title: 'JLPT N1 Curriculum (Advanced / 最上級)',
      subtitle: 'The highest tier of Japanese proficiency. Comprehend intricate literary prose, academic lectures, complex philosophical debates, and all 2,136 Joyo Kanji.',
      sections: [
        { title: 'Literary & Classical Expressions', desc: 'Nuanced grammar forms including ~ya ina ya, ~ga hayai ka, and ~wo kawakiri ni.' },
        { title: 'Complete Joyo Kanji (2,136 Kanji)', desc: 'Full mastery of all standard educational kanji with rare onyomi/kunyomi readings.' },
        { title: 'Critical Reading & Editorial Analysis', desc: 'Advanced texts covering philosophy, sociology, economics, and technical commentary.' },
        { title: 'Academic & Professional Audio', desc: 'University lectures, roundtable debates, press conferences, and abstract presentations.' },
      ]
    }
  };

  const renderN4Cards = (lessons) => {
    const isN4LevelUnlocked = isLevelUnlocked('N4', progData);

    return (
      <div className="n4-grammar-grid">
        {lessons.map((lesson) => {
          const unlocked = isN4LevelUnlocked && isLessonUnlocked(lesson.id, 'N4', progData);
          const isCompleted = isLessonCompleted(lesson.id, progData);
          const prog = lessonProgress[lesson.id];
          const quizScore = prog?.quizScore ?? progData.lessons?.[lesson.id]?.quizScore ?? 0;
          const firstEx = getLessonPreviewExample(lesson);

          return (
            <div
              key={lesson.id}
              className={`n4-grammar-card ${isCompleted ? 'is-completed' : ''} ${!unlocked ? 'is-locked' : ''}`}
            >
              <div className="n4-grammar-header">
                <span className="grammar-badge">{lesson.category}</span>
                {isCompleted ? (
                  <span className="n5-score-pill completed">
                    <AiOutlineCheckCircle size={13} /> Completed
                  </span>
                ) : !unlocked ? (
                  <span className="n5-score-pill locked">
                    <AiOutlineLock size={12} /> Locked
                  </span>
                ) : (
                  <span className="grammar-lesson-num">Lesson {lesson.number}</span>
                )}
              </div>

              <h3 className="grammar-card-title">{lesson.shortTitle}</h3>
              <p className="grammar-card-desc">{lesson.subtitle}</p>

              {lesson.formula && (
                <div className="grammar-formula-box">
                  <span className="formula-tag">Form</span>
                  <code className="formula-code">{lesson.formula}</code>
                </div>
              )}

              {firstEx && (
                <div className="grammar-example-preview">
                  <div className="example-text">
                    <span className="example-jp">{firstEx.jp}</span>
                    <span className="example-en">{firstEx.en}</span>
                  </div>
                  <button
                    type="button"
                    className="example-audio-btn"
                    onClick={() => speakJapanese(firstEx.jp)}
                    title="Pronounce example"
                    aria-label={`Pronounce ${firstEx.jp}`}
                  >
                    <AiOutlineSound size={16} />
                  </button>
                </div>
              )}

              <div className={`n4-card-footer ${!unlocked ? 'locked-footer' : ''}`}>
                {unlocked ? (
                  <Link
                    to={`/learn/n4/${lesson.id}`}
                    className="btn-primary n4-action-btn"
                  >
                    {isCompleted ? 'Review & Retake' : 'Start Lesson'} <AiOutlineArrowRight size={14} />
                  </Link>
                ) : (
                  <>
                    <button type="button" className="btn-secondary n4-action-btn is-locked-btn" disabled>
                      <AiOutlineLock size={14} /> Locked
                    </button>
                    {isN4LevelUnlocked && (
                      <Link
                        to={`/learn/n4/${lesson.id}?mode=skip`}
                        className="lesson-skip-btn"
                        title="Skip this lesson by passing an assessment quiz"
                      >
                        Skip <AiOutlineArrowRight size={12} />
                      </Link>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderN3Cards = (lessons) => {
    const isN3LevelUnlocked = isLevelUnlocked('N3', progData);

    return (
      <div className="n4-grammar-grid">
        {lessons.map((lesson) => {
          const unlocked = isN3LevelUnlocked && isLessonUnlocked(lesson.id, 'N3', progData);
          const isCompleted = isLessonCompleted(lesson.id, progData);
          const prog = lessonProgress[lesson.id];
          const quizScore = prog?.quizScore ?? progData.lessons?.[lesson.id]?.quizScore ?? 0;
          const firstEx = getLessonPreviewExample(lesson);

          return (
            <div
              key={lesson.id}
              className={`n4-grammar-card ${isCompleted ? 'is-completed' : ''} ${!unlocked ? 'is-locked' : ''}`}
            >
              <div className="n4-grammar-header">
                <span className="grammar-badge">{lesson.category}</span>
                {isCompleted ? (
                  <span className="n5-score-pill completed">
                    <AiOutlineCheckCircle size={13} /> Completed
                  </span>
                ) : !unlocked ? (
                  <span className="n5-score-pill locked">
                    <AiOutlineLock size={12} /> Locked
                  </span>
                ) : (
                  <span className="grammar-lesson-num">Lesson {lesson.number}</span>
                )}
              </div>

              <h3 className="grammar-card-title">{lesson.shortTitle}</h3>
              <p className="grammar-card-desc">{lesson.subtitle}</p>

              {lesson.formula && (
                <div className="grammar-formula-box">
                  <span className="formula-tag">Form</span>
                  <code className="formula-code">{lesson.formula}</code>
                </div>
              )}

              {lesson.youtubeId && (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '6px', fontSize: '0.78rem', color: '#ef4444', fontWeight: 600, margin: '6px 0' }}>
                  <AiOutlinePlayCircle size={14} />
                  <span>YouTube Drill</span>
                  {lesson.duration && <span style={{ color: 'var(--text-muted, #888)', fontWeight: 400 }}>• {lesson.duration}</span>}
                </div>
              )}

              {firstEx && (
                <div className="grammar-example-preview">
                  <div className="example-text">
                    <span className="example-jp">{firstEx.jp}</span>
                    <span className="example-en">{firstEx.en}</span>
                  </div>
                  <button
                    type="button"
                    className="example-audio-btn"
                    onClick={() => speakJapanese(firstEx.jp)}
                    title="Pronounce example"
                    aria-label={`Pronounce ${firstEx.jp}`}
                  >
                    <AiOutlineSound size={16} />
                  </button>
                </div>
              )}

              <div className={`n4-card-footer ${!unlocked ? 'locked-footer' : ''}`}>
                {unlocked ? (
                  <Link
                    to={`/learn/n3/${lesson.id}`}
                    className="btn-primary n4-action-btn"
                  >
                    {isCompleted ? 'Review & Retake' : 'Start Lesson'} <AiOutlineArrowRight size={14} />
                  </Link>
                ) : (
                  <>
                    <button type="button" className="btn-secondary n4-action-btn is-locked-btn" disabled>
                      <AiOutlineLock size={14} /> Locked
                    </button>
                    {isN3LevelUnlocked && (
                      <Link
                        to={`/learn/n3/${lesson.id}?mode=skip`}
                        className="lesson-skip-btn"
                        title="Skip this lesson by passing an assessment quiz"
                      >
                        Skip <AiOutlineArrowRight size={12} />
                      </Link>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="page-content">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '8px',
        }}
      >
        <div>
          <h1 style={{ margin: 0 }}>JLPT Lessons & Curriculum</h1>
          <p style={{ margin: '4px 0 0' }}>
            Master Japanese with structured grammar lessons, stroke order tables, and interactive quizzes.
          </p>
        </div>
        <Link
          to="/skill-tree"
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
          <AiOutlineBranches size={17} />
          <span>Open Thematic Skill Tree</span>
        </Link>
      </div>

      {/* AI Intelligence Suite */}
      <section className="learn-section" style={{ marginTop: '24px' }}>
        <div style={{
          background: 'var(--bg-card, #ffffff)',
          border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '16px',
          padding: '24px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '20px',
          flexWrap: 'wrap'
        }}>
          <div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{
                backgroundColor: '#ea580c',
                color: '#fff',
                fontSize: '0.75rem',
                fontWeight: 800,
                padding: '3px 8px',
                borderRadius: '9999px',
                textTransform: 'uppercase'
              }}>Offline Local AI</span>
              <span style={{ color: 'var(--text-muted, #64748b)', fontSize: '0.8rem', fontWeight: 600 }}>Qwen 2.5 1.5B</span>
            </div>
            <h2 style={{ margin: '0 0 6px 0', fontSize: '1.4rem', color: 'var(--text-primary, #0f172a)' }}>AI Japanese Sentence Coach</h2>
            <p style={{ margin: 0, color: 'var(--text-secondary, #475569)', fontSize: '0.9rem', maxWidth: '650px' }}>
              Draft your own Japanese sentences and get real-time grammatical breakdowns, particle analysis, and native phrasing refinements completely offline.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <Link to="/learn/sentence-coach" className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <AiOutlineThunderbolt size={18} /> Open Sentence Coach
            </Link>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => window.dispatchEvent(new CustomEvent('hirakanjee_open_ai_dialogue'))}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
            >
              <AiOutlineMessage size={18} /> Conversational Practice
            </button>
          </div>
        </div>
      </section>

      {/* 1. Basic Handwriting Scripts on Top */}
      <section className="learn-section" style={{ marginTop: '28px' }}>
        <h2>Basic Handwriting Scripts</h2>
        <div className="section-grid">
          <div className="topic-card">
            <h3>Hiragana (71)</h3>
            <p>Learn the fundamental Japanese syllabary used for native words and grammatical markers.</p>
            <Link to="/learn/hiragana" className="btn-primary">Start Learning</Link>
          </div>
          <div className="topic-card">
            <h3>Katakana (72)</h3>
            <p>Master the syllabary used for loanwords, foreign names, and onomatopoeia.</p>
            <Link to="/learn/katakana" className="btn-primary">Start Learning</Link>
          </div>
          <div className="topic-card">
            <h3>Kanji</h3>
            <p>Master essential N5 and N4 kanji characters categorized by level and area with On/Kun readings and handwriting practice.</p>
            <Link to="/learn/kanji" className="btn-primary">Start Learning</Link>
          </div>
        </div>
      </section>

      {/* 2. JLPT Level Tabs Navigation */}
      <div className="jlpt-tabs-container">
        <div className="jlpt-tabs-bar">
          {jlptLevels.map((lvl) => {
            const isLvlUnlocked = isLevelUnlocked(lvl.id, progData);
            return (
              <button
                key={lvl.id}
                type="button"
                className={`jlpt-tab-btn ${activeLevel === lvl.id ? 'active' : ''} ${!isLvlUnlocked ? 'tab-locked' : ''}`}
                onClick={() => setActiveLevel(lvl.id)}
              >
                <span>{lvl.label}</span>
                <span className="jlpt-tab-pill">
                  {!isLvlUnlocked ? (
                    <>
                      <AiOutlineLock size={11} style={{ marginRight: '3px' }} />
                      Locked
                    </>
                  ) : (
                    lvl.desc
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Level Curriculum Content */}
      {activeLevel === 'N5' ? (
        <div className="learn-sections">
          {/* Render MLC Japanese N5 Curriculum Sections (1-8) */}
          {n5Curriculum.map((section) => {
            const sectionCompletedCount = section.lessons.filter((l) => isLessonCompleted(l.id, progData)).length;

            return (
              <section key={section.id} className="learn-section">
                <div className="section-header-row">
                  <div>
                    <h2>{section.title}</h2>
                    <p className="section-header-sub">
                      {section.description || section.subtitle}
                    </p>
                  </div>
                  <div className="curriculum-progress-badge">
                    <AiOutlineTrophy size={16} />
                    <span>{sectionCompletedCount} / {section.lessons.length} Completed</span>
                  </div>
                </div>

                <div className="n5-core-grid">
                  {section.lessons.map((lesson) => {
                    const unlocked = isLessonUnlocked(lesson.id, 'N5', progData);
                    const isCompleted = isLessonCompleted(lesson.id, progData);
                    const prog = lessonProgress[lesson.id];
                    const quizScore = prog?.quizScore ?? progData.lessons?.[lesson.id]?.quizScore ?? 0;

                    const lessonPreviewEx = getLessonPreviewExample(lesson);

                    return (
                      <div
                        key={lesson.id}
                        className={`n5-lesson-card ${isCompleted ? 'is-completed' : ''} ${!unlocked ? 'is-locked' : ''}`}
                      >
                        <div className="n5-card-header">
                          <span className="n5-lesson-num">Lesson {lesson.number}</span>
                          {isCompleted ? (
                            <span className="n5-score-pill completed">
                              <AiOutlineCheckCircle size={13} /> Completed
                            </span>
                          ) : !unlocked ? (
                            <span className="n5-score-pill locked">
                              <AiOutlineLock size={12} /> Locked
                            </span>
                          ) : (
                            <span className="n5-score-pill pending">Ready</span>
                          )}
                        </div>
                        <h3 className="n5-card-title">{lesson.shortTitle}</h3>
                        <p className="n5-card-desc">{lesson.subtitle}</p>

                        {lessonPreviewEx && (
                          <div className="grammar-example-preview">
                            <div className="example-text">
                              <span className="example-jp">{lessonPreviewEx.jp}</span>
                              <span className="example-en">{lessonPreviewEx.en}</span>
                            </div>
                            <button
                              type="button"
                              className="example-audio-btn"
                              onClick={() => speakJapanese(lessonPreviewEx.jp)}
                              title="Pronounce example"
                              aria-label={`Pronounce ${lessonPreviewEx.jp}`}
                            >
                              <AiOutlineSound size={16} />
                            </button>
                          </div>
                        )}

                        <div className={`n5-card-footer ${!unlocked ? 'locked-footer' : ''}`}>
                          {unlocked ? (
                            <Link
                              to={`/learn/n5/${lesson.id}`}
                              className="btn-primary n5-action-btn"
                            >
                              {isCompleted ? 'Review & Retake' : 'Start Lesson'} <AiOutlineArrowRight size={14} />
                            </Link>
                          ) : (
                            <>
                              <button type="button" className="btn-secondary n5-action-btn is-locked-btn" disabled>
                                <AiOutlineLock size={14} /> Locked
                              </button>
                              <Link
                                to={`/learn/n5/${lesson.id}?mode=skip`}
                                className="lesson-skip-btn"
                                title="Skip this lesson by passing an assessment quiz"
                              >
                                Skip <AiOutlineArrowRight size={12} />
                              </Link>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}

          {/* Capstone Level Exam Section: JLPT N5 */}
          <section className="learn-section level-exam-section">
            <div className="level-exam-card">
              <div className="level-exam-header">
                <div className="level-exam-badge">
                  <AiOutlineTrophy size={18} />
                  <span>JLPT N5 Capstone Certification</span>
                </div>
                {progData.exams?.['N5']?.passed ? (
                  <span className="exam-status-pill passed">
                    <AiOutlineCheckCircle size={14} /> Passed ({progData.exams['N5'].score || 100}%) • N4 Unlocked
                  </span>
                ) : (
                  <span className="exam-status-pill pending">
                    Prerequisite for JLPT N4
                  </span>
                )}
              </div>

              <div className="level-exam-body">
                <h2>{n5LevelExamLesson.title}</h2>
                <p className="level-exam-sub">{n5LevelExamLesson.subtitle}</p>

                <div className="level-exam-stats-row">
                  <div className="exam-stat">
                    <span className="stat-label">Exam Format</span>
                    <span className="stat-val">25 Questions</span>
                  </div>
                  <div className="exam-stat">
                    <span className="stat-label">Coverage</span>
                    <span className="stat-val">Grammar, Verbs, Particles, Audio</span>
                  </div>
                  <div className="exam-stat">
                    <span className="stat-label">Passing Mark</span>
                    <span className="stat-val">80% or Higher</span>
                  </div>
                  <div className="exam-stat">
                    <span className="stat-label">Progression Key</span>
                    <span className="stat-val">Unlocks JLPT N4 Curriculum</span>
                  </div>
                </div>
              </div>

              <div className="level-exam-footer">
                <Link to="/learn/n5/n5-level-exam" className="btn-primary level-exam-cta">
                  {progData.exams?.['N5']?.passed ? 'Retake JLPT N5 Exam' : 'Take JLPT N5 Exam'} <AiOutlineArrowRight size={16} />
                </Link>
              </div>
            </div>
          </section>
        </div>
      ) : activeLevel === 'N4' ? (
        <div className="learn-sections n4-curriculum-container">
          {!isLevelUnlocked('N4', progData) && (
            <div className="level-locked-banner">
              <div className="level-locked-content">
                <AiOutlineLock size={28} className="level-locked-icon" />
                <div>
                  <h3>JLPT N4 Curriculum is Currently Locked</h3>
                  <p>Complete and pass the JLPT N5 Comprehensive Level Exam (80%+ score) to unlock the JLPT N4 curriculum.</p>
                </div>
              </div>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setActiveLevel('N5')}
              >
                Go to N5 Exam <AiOutlineArrowRight size={14} />
              </button>
            </div>
          )}

          {/* 1. Core Study Components (What to Study for JLPT N4) */}
          <section className="learn-section">
            <div className="section-header-row">
              <div>
                <h2>{n4StudyComponents.title}</h2>
                <p className="section-header-sub">
                  {n4StudyComponents.description}
                </p>
              </div>
            </div>

            <div className="n4-study-components-grid">
              {n4StudyComponents.checklist.map((item) => (
                <div key={item.id} className="n4-study-card">
                  <div className="n4-study-badge">{item.badge}</div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 2. Grammar Guide (JLPT N4) */}
          <section className="learn-section">
            <div className="section-header-row">
              <div>
                <h2>Grammar Guide (JLPT N4)</h2>
                <p className="section-header-sub">
                  Learn the most important JLPT N4 grammar patterns with simple explanations and targeted practice links. Focus on conditionals, giving/receiving, explanations, and passive/causative forms.
                </p>
              </div>
              <div className="curriculum-progress-badge">
                <AiOutlineTrophy size={16} />
                <span>
                  {n4GrammarLessons.filter((l) => isLessonCompleted(l.id, progData)).length} / {n4GrammarLessons.length} Completed
                </span>
              </div>
            </div>
            {renderN4Cards(n4GrammarLessons)}
          </section>

          {/* 3. Verb Forms & Key Differences (JLPT N4) */}
          <section className="learn-section">
            <div className="section-header-row">
              <div>
                <h2>Verb Forms & Key Differences (JLPT N4)</h2>
                <p className="section-header-sub">
                  Review essential N4 verb forms such as potential and volitional, plus compound verbs and transitive vs intransitive pairs. These patterns appear often in reading, listening, and conversation.
                </p>
              </div>
              <div className="curriculum-progress-badge">
                <AiOutlineTrophy size={16} />
                <span>
                  {n4VerbLessons.filter((l) => isLessonCompleted(l.id, progData)).length} / {n4VerbLessons.length} Completed
                </span>
              </div>
            </div>
            {renderN4Cards(n4VerbLessons)}
          </section>

          {/* 4. Adjectives (JLPT N4) */}
          <section className="learn-section">
            <div className="section-header-row">
              <div>
                <h2>Adjectives (JLPT N4)</h2>
                <p className="section-header-sub">
                  Expand your descriptive power with N4-level i-adjectives and na-adjectives. Practice common adjective patterns and review kanji spellings used at this level.
                </p>
              </div>
              <div className="curriculum-progress-badge">
                <AiOutlineTrophy size={16} />
                <span>
                  {n4AdjectiveLessons.filter((l) => isLessonCompleted(l.id, progData)).length} / {n4AdjectiveLessons.length} Completed
                </span>
              </div>
            </div>
            {renderN4Cards(n4AdjectiveLessons)}
          </section>

          {/* 5. Kanji for JLPT N4 */}
          <section className="learn-section">
            <div className="section-header-row">
              <div>
                <h2>Kanji for JLPT N4</h2>
                <p className="section-header-sub">
                  Build kanji recognition and writing confidence with N4 kanji quizzes, flashcards, and email practice. Study in small sets and review frequently.
                </p>
              </div>
              <div className="curriculum-progress-badge">
                <AiOutlineTrophy size={16} />
                <span>
                  {n4KanjiLessons.filter((l) => isLessonCompleted(l.id, progData)).length} / {n4KanjiLessons.length} Completed
                </span>
              </div>
            </div>
            {renderN4Cards(n4KanjiLessons)}
          </section>

          {/* 6. Listening Practice (JLPT N4) */}
          <section className="learn-section">
            <div className="section-header-row">
              <div>
                <h2>Listening Practice (JLPT N4)</h2>
                <p className="section-header-sub">
                  Improve comprehension with short listening drills designed for the JLPT N4 level. Practice regularly to build speed, accuracy, and real-life understanding.
                </p>
              </div>
              <div className="curriculum-progress-badge">
                <AiOutlineTrophy size={16} />
                <span>
                  {n4ListeningLessons.filter((l) => isLessonCompleted(l.id, progData)).length} / {n4ListeningLessons.length} Completed
                </span>
              </div>
            </div>
            {renderN4Cards(n4ListeningLessons)}
          </section>

          {/* 7. Essential Practice Topics & Nuance Mastery (JLPT N4) */}
          <section className="learn-section">
            <div className="section-header-row">
              <div>
                <h2>Essential Practice Topics & Nuance Mastery (JLPT N4)</h2>
                <p className="section-header-sub">
                  Strengthen high-frequency patterns, connect grammar points naturally, and master vital nuance distinctions. These targeted practice topics bridge foundational grammar into fluent conversational understanding.
                </p>
              </div>
              <div className="curriculum-progress-badge">
                <AiOutlineTrophy size={16} />
                <span>
                  {n4PracticeLessons.filter((l) => isLessonCompleted(l.id, progData)).length} / {n4PracticeLessons.length} Completed
                </span>
              </div>
            </div>
            {renderN4Cards(n4PracticeLessons)}
          </section>

          {/* Capstone Level Exam Section: JLPT N4 */}
          <section className="learn-section level-exam-section">
            <div className="level-exam-card">
              <div className="level-exam-header">
                <div className="level-exam-badge">
                  <AiOutlineTrophy size={18} />
                  <span>JLPT N4 Capstone Certification</span>
                </div>
                {progData.exams?.['N4']?.passed ? (
                  <span className="exam-status-pill passed">
                    <AiOutlineCheckCircle size={14} /> Passed ({progData.exams['N4'].score || 100}%) • N3 Unlocked
                  </span>
                ) : (
                  <span className="exam-status-pill pending">
                    Prerequisite for JLPT N3
                  </span>
                )}
              </div>

              <div className="level-exam-body">
                <h2>{n4LevelExamLesson.title}</h2>
                <p className="level-exam-sub">{n4LevelExamLesson.subtitle}</p>

                <div className="level-exam-stats-row">
                  <div className="exam-stat">
                    <span className="stat-label">Exam Format</span>
                    <span className="stat-val">25 Questions</span>
                  </div>
                  <div className="exam-stat">
                    <span className="stat-label">Coverage</span>
                    <span className="stat-val">Conditionals, Passive, Keigo, Kanji</span>
                  </div>
                  <div className="exam-stat">
                    <span className="stat-label">Passing Mark</span>
                    <span className="stat-val">80% or Higher</span>
                  </div>
                  <div className="exam-stat">
                    <span className="stat-label">Progression Key</span>
                    <span className="stat-val">Unlocks JLPT N3 Curriculum</span>
                  </div>
                </div>
              </div>

              <div className="level-exam-footer">
                {isLevelUnlocked('N4', progData) ? (
                  <Link to="/learn/n4/n4-level-exam" className="btn-primary level-exam-cta">
                    {progData.exams?.['N4']?.passed ? 'Retake JLPT N4 Exam' : 'Take JLPT N4 Exam'} <AiOutlineArrowRight size={16} />
                  </Link>
                ) : (
                  <button type="button" className="btn-secondary level-exam-cta is-locked-btn" disabled>
                    <AiOutlineLock size={16} /> Prerequisite: Pass N5 Exam First
                  </button>
                )}
              </div>
            </div>
          </section>

        </div>
      ) : activeLevel === 'N3' ? (
        <div className="learn-sections n4-curriculum-container">
          {!isLevelUnlocked('N3', progData) && (
            <div className="level-locked-banner">
              <div className="level-locked-content">
                <AiOutlineLock size={28} className="level-locked-icon" />
                <div>
                  <h3>JLPT N3 Curriculum is Currently Locked</h3>
                  <p>Complete and pass the JLPT N4 Comprehensive Level Exam (80%+ score) to unlock the JLPT N3 curriculum.</p>
                </div>
              </div>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setActiveLevel('N4')}
              >
                Go to N4 Exam <AiOutlineArrowRight size={14} />
              </button>
            </div>
          )}

          {/* 1. Core Study Components (What to Study for JLPT N3) */}
          <section className="learn-section">
            <div className="section-header-row">
              <div>
                <h2>{n3StudyComponents.title}</h2>
                <p className="section-header-sub">
                  {n3StudyComponents.description}
                </p>
              </div>
            </div>

            <div className="n4-study-components-grid">
              {n3StudyComponents.checklist.map((item) => (
                <div key={item.id} className="n4-study-card">
                  <div className="n4-study-badge">{item.badge}</div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 2. Essential Grammar Guide (JLPT N3) */}
          <section className="learn-section">
            <div className="section-header-row">
              <div>
                <h2>Essential Grammar Guide (JLPT N3)</h2>
                <p className="section-header-sub">
                  Detailed explanations, formulas, conversational examples, and interactive usage quizzes for 32 core intermediate grammar points from MLC Japanese.
                </p>
              </div>
              <div className="curriculum-progress-badge">
                <AiOutlineTrophy size={16} />
                <span>
                  {n3GrammarLessons.filter((l) => isLessonCompleted(l.id, progData)).length} / {n3GrammarLessons.length} Completed
                </span>
              </div>
            </div>
            {renderN3Cards(n3GrammarLessons)}
          </section>

          {/* 3. Kanji Video Drills & Quizzes (JLPT N3) */}
          <section className="learn-section">
            <div className="section-header-row">
              <div>
                <h2>Kanji Video Drills & Quizzes (JLPT N3)</h2>
                <p className="section-header-sub">
                  Watch official MLC Japanese YouTube video resources with speed drills, stroke recognition, on/kun readings, and 100 interactive kanji quiz challenges.
                </p>
              </div>
              <div className="curriculum-progress-badge">
                <AiOutlineTrophy size={16} />
                <span>
                  {n3KanjiVideoLessons.filter((l) => isLessonCompleted(l.id, progData)).length} / {n3KanjiVideoLessons.length} Completed
                </span>
              </div>
            </div>
            {renderN3Cards(n3KanjiVideoLessons)}
          </section>

          {/* 4. Grammar Skill Drills (JLPT N3) */}
          <section className="learn-section">
            <div className="section-header-row">
              <div>
                <h2>Grammar Skill Drills (120 Questions)</h2>
                <p className="section-header-sub">
                  Master intermediate sentence logic, nuance discrimination, and JLPT-style fill-in-the-blank questions organized in 12 comprehensive sets.
                </p>
              </div>
              <div className="curriculum-progress-badge">
                <AiOutlineTrophy size={16} />
                <span>
                  {n3DrillLessons.filter((l) => isLessonCompleted(l.id, progData)).length} / {n3DrillLessons.length} Completed
                </span>
              </div>
            </div>
            {renderN3Cards(n3DrillLessons)}
          </section>

          {/* 5. Study Plan & Roadmap (JLPT N3) */}
          <section className="learn-section">
            <div className="section-header-row">
              <div>
                <h2>Study Plan & Preparation Strategy</h2>
                <p className="section-header-sub">
                  Recommended 9–12 month study timeline from N4 to N3, study tips, textbook guides, and official MLC study plan PDF reference.
                </p>
              </div>
              <div className="curriculum-progress-badge">
                <AiOutlineTrophy size={16} />
                <span>
                  {n3StrategyLessons.filter((l) => isLessonCompleted(l.id, progData)).length} / {n3StrategyLessons.length} Completed
                </span>
              </div>
            </div>
            {renderN3Cards(n3StrategyLessons)}
          </section>

          {/* Capstone Level Exam Section: JLPT N3 */}
          <section className="learn-section level-exam-section">
            <div className="level-exam-card">
              <div className="level-exam-header">
                <div className="level-exam-badge">
                  <AiOutlineTrophy size={18} />
                  <span>JLPT N3 Capstone Certification</span>
                </div>
                {progData.exams?.['N3']?.passed ? (
                  <span className="exam-status-pill passed">
                    <AiOutlineCheckCircle size={14} /> Passed ({progData.exams['N3'].score || 100}%) • N2 Unlocked
                  </span>
                ) : (
                  <span className="exam-status-pill pending">
                    Prerequisite for JLPT N2
                  </span>
                )}
              </div>

              <div className="level-exam-body">
                <h2>{n3LevelExamLesson.title}</h2>
                <p className="level-exam-sub">{n3LevelExamLesson.subtitle}</p>

                <div className="level-exam-stats-row">
                  <div className="exam-stat">
                    <span className="stat-label">Exam Format</span>
                    <span className="stat-val">25 Questions</span>
                  </div>
                  <div className="exam-stat">
                    <span className="stat-label">Coverage</span>
                    <span className="stat-val">Grammar Nuances, Kanji, Video Drills, Logic</span>
                  </div>
                  <div className="exam-stat">
                    <span className="stat-label">Passing Mark</span>
                    <span className="stat-val">80% or Higher</span>
                  </div>
                  <div className="exam-stat">
                    <span className="stat-label">Progression Key</span>
                    <span className="stat-val">Unlocks JLPT N2 Curriculum</span>
                  </div>
                </div>
              </div>

              <div className="level-exam-footer">
                {isLevelUnlocked('N3', progData) ? (
                  <Link to="/learn/n3/n3-level-exam" className="btn-primary level-exam-cta">
                    {progData.exams?.['N3']?.passed ? 'Retake JLPT N3 Exam' : 'Take JLPT N3 Exam'} <AiOutlineArrowRight size={16} />
                  </Link>
                ) : (
                  <button type="button" className="btn-secondary level-exam-cta is-locked-btn" disabled>
                    <AiOutlineLock size={16} /> Prerequisite: Pass N4 Exam First
                  </button>
                )}
              </div>
            </div>
          </section>

        </div>
      ) : (
        /* Placeholder for N2 - N1 */
        <div className="learn-sections">
          {!isLevelUnlocked(activeLevel, progData) && (
            <div className="level-locked-banner">
              <div className="level-locked-content">
                <AiOutlineLock size={28} className="level-locked-icon" />
                <div>
                  <h3>JLPT {activeLevel} Curriculum is Locked</h3>
                  <p>
                    Pass the JLPT {activeLevel === 'N2' ? 'N3' : 'N2'} Comprehensive Level Exam (80%+ score) to unlock JLPT {activeLevel}.
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setActiveLevel(activeLevel === 'N2' ? 'N3' : 'N2')}
              >
                Go to {activeLevel === 'N2' ? 'N3' : 'N2'} Curriculum <AiOutlineArrowRight size={14} />
              </button>
            </div>
          )}

          <div className="jlpt-placeholder-hero">
            <div>
              <div className="jlpt-placeholder-title">{placeholderData[activeLevel]?.title}</div>
              <p className="jlpt-placeholder-sub">{placeholderData[activeLevel]?.subtitle}</p>
            </div>
            <div className="jlpt-status-tag">
              <span>Under Active Development</span>
            </div>
          </div>

          <section className="learn-section">
            <h2>Planned Curriculum Modules</h2>
            <div className="jlpt-preview-grid">
              {placeholderData[activeLevel]?.sections?.map((sec, idx) => (
                <div key={idx} className="jlpt-preview-card">
                  <span className="jlpt-preview-badge">Module 0{idx + 1}</span>
                  <h4>{sec.title}</h4>
                  <p>{sec.desc}</p>
                  <span className="jlpt-status-tag" style={{ fontSize: '0.78rem', padding: '4px 10px' }}>
                    Coming Soon
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Capstone Level Exam Section for N2 - N1 */}
          <section className="learn-section level-exam-section">
            <div className="level-exam-card">
              <div className="level-exam-header">
                <div className="level-exam-badge">
                  <AiOutlineTrophy size={18} />
                  <span>JLPT {activeLevel} Capstone Certification</span>
                </div>
                <span className="exam-status-pill pending">
                  {activeLevel === 'N1' ? 'Master Certification' : 'Prerequisite for JLPT N1'}
                </span>
              </div>

              <div className="level-exam-body">
                <h2>JLPT {activeLevel} Comprehensive Level Certification Exam</h2>
                <p className="level-exam-sub">
                  Comprehensive 25-question capstone exam covering all grammar nuances, kanji reading, and listening comprehension for JLPT {activeLevel}.
                </p>

                <div className="level-exam-stats-row">
                  <div className="exam-stat">
                    <span className="stat-label">Exam Format</span>
                    <span className="stat-val">25 Questions</span>
                  </div>
                  <div className="exam-stat">
                    <span className="stat-label">Passing Mark</span>
                    <span className="stat-val">80% or Higher</span>
                  </div>
                  <div className="exam-stat">
                    <span className="stat-label">Certification</span>
                    <span className="stat-val">{activeLevel === 'N1' ? 'Master Certification' : 'Unlocks JLPT N1'}</span>
                  </div>
                </div>
              </div>

              <div className="level-exam-footer">
                <button type="button" className="btn-secondary level-exam-cta is-locked-btn" disabled>
                  <AiOutlineLock size={16} /> Available with Full {activeLevel} Curriculum
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}


