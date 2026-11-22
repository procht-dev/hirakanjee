import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AiOutlineFire, AiOutlineArrowRight } from 'react-icons/ai';

export default function HomePage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchHomeStats = () => {
      if (window.db?.getStats) {
        window.db.getStats().then(setStats).catch(() => {});
      } else {
        setStats(null);
      }
    };
    fetchHomeStats();
    window.addEventListener('hirakanjee_global_reset', fetchHomeStats);
    return () => window.removeEventListener('hirakanjee_global_reset', fetchHomeStats);
  }, []);

  return (
    <div className="page-content">
      <div className="dashboard-hero" style={{ marginBottom: '24px' }}>
        <div className="dashboard-hero-content">
          <div className="dashboard-streak-pill">
            <AiOutlineFire size={18} />
            <span>{stats?.currentStreak || 0} Day Streak</span>
          </div>
          <h1>Welcome to Hirakanjee</h1>
          <p>The AI-powered Japanese handwriting mastery & spaced repetition system.</p>
        </div>

        <div className="dashboard-hero-actions">
          <Link to="/learn/hiragana" className="srs-due-badge">
            <AiOutlineArrowRight size={18} />
            <span>Character Practice</span>
          </Link>
          <Link to="/learn" className="btn-primary">
            Browse Lessons
          </Link>
        </div>
      </div>

      <div className="learn-sections">
        <section className="learn-section">
          <h2>Start Practicing</h2>
          <div className="section-grid">
            <div className="topic-card">
              <h3>Hiragana (71)</h3>
              <p>Master native phonetic characters with real-time AI handwriting grading.</p>
              <Link to="/learn/hiragana" className="btn-primary">Study Hiragana</Link>
            </div>
            <div className="topic-card">
              <h3>Katakana (71)</h3>
              <p>Learn script for loanwords and onomatopoeia with guided stroke recognition.</p>
              <Link to="/learn/katakana" className="btn-primary">Study Katakana</Link>
            </div>
            <div className="topic-card">
              <h3>Kanji</h3>
              <p>Master essential N5 and N4 Kanji characters with On/Kun readings, stroke order, and AI grading.</p>
              <Link to="/learn/kanji" className="btn-primary">Study Kanji</Link>
            </div>
          </div>
        </section>

        {/* Quick Topic Jump — JLPT N5 */}
        <section className="learn-section">
          <h2>Quick Topic Jump (JLPT N5)</h2>
          <div className="section-grid">
            <div className="topic-card">
              <h3>Basic Sentences</h3>
              <p>Learn to construct simple sentences, topic-comment patterns, and greetings.</p>
              <Link to="/learn/n5/basic-structure" className="btn-primary">Start Lesson</Link>
            </div>
            <div className="topic-card">
              <h3>Particles (は, が, を, に, で)</h3>
              <p>Understand key grammatical markers, contrast, locations, and time deadlines.</p>
              <Link to="/learn/n5/part-wa-ga" className="btn-primary">Start Lesson</Link>
            </div>
            <div className="topic-card">
              <h3>Adjectives (い & な)</h3>
              <p>Learn 104+ adjectives, degree words, exceptions, and conjugations.</p>
              <Link to="/learn/n5/adj-list" className="btn-primary">Start Lesson</Link>
            </div>
            <div className="topic-card">
              <h3>Verbs</h3>
              <p>Master movement, existence, 40 core masu verbs, te-form, and plain forms.</p>
              <Link to="/learn/n5/verb-movement" className="btn-primary">Start Lesson</Link>
            </div>
            <div className="topic-card">
              <h3>Special Topics</h3>
              <p>Fractions, quiz symbols, expressing opinions (sou omoimasu), and apologies.</p>
              <Link to="/learn/n5/special-fractions" className="btn-primary">Start Lesson</Link>
            </div>
            <div className="topic-card">
              <h3>Listening Comprehension</h3>
              <p>Real-world Japanese audio dialogues, tasks, and Te-form listening patterns.</p>
              <Link to="/learn/n5/listening-n5-mastery" className="btn-primary">Start Lesson</Link>
            </div>
          </div>
        </section>

        {/* Quick Topic Jump — JLPT N4 */}
        <section className="learn-section">
          <h2>Quick Topic Jump (JLPT N4)</h2>
          <div className="section-grid">
            <div className="topic-card">
              <h3>Giving & Receiving</h3>
              <p>て-form giving/receiving verbs: あげる, もらう, くれる.</p>
              <Link to="/learn/n4/te-agemasu-moraimasu-kuremasu" className="btn-primary">Start Lesson</Link>
            </div>
            <div className="topic-card">
              <h3>Conditional Forms</h3>
              <p>Four conditional structures: たら, ば, と, なら.</p>
              <Link to="/learn/n4/tara-conditional" className="btn-primary">Start Lesson</Link>
            </div>
            <div className="topic-card">
              <h3>Passive & Causative</h3>
              <p>受身・使役 — describe actions done to or caused for others.</p>
              <Link to="/learn/n4/passive-ukemi" className="btn-primary">Start Lesson</Link>
            </div>
            <div className="topic-card">
              <h3>Potential Form</h3>
              <p>Express what you can or cannot do in Japanese.</p>
              <Link to="/learn/n4/potential-form" className="btn-primary">Start Lesson</Link>
            </div>
            <div className="topic-card">
              <h3>N4 Kanji Quiz</h3>
              <p>100 essential N4 Kanji reading quiz across 10 structured sets.</p>
              <Link to="/learn/n4/n4-kanji-quiz-100" className="btn-primary">Start Quiz</Link>
            </div>
            <div className="topic-card">
              <h3>Listening Practice</h3>
              <p>Graded N4 listening drills with native speakers.</p>
              <Link to="/learn/n4/n4-listening-01-10" className="btn-primary">Start Listening</Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

