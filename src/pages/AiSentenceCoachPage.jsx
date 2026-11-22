import React, { useState, useEffect, useRef } from 'react';
import {
  AiOutlineSound,
  AiOutlineCheckCircle,
  AiOutlineReload,
  AiOutlineThunderbolt,
  AiOutlineInfoCircle,
  AiOutlineArrowRight,
  AiOutlineCopy,
  AiOutlineEdit,
  AiOutlineCheck,
  AiOutlineWarning,
} from 'react-icons/ai';
import { speakJapanese } from '../utils/audio';
import { aiService } from '../services/aiService';
import { AI_CONFIG } from '../config/aiConfig';
import './AiSentenceCoachPage.css';

export default function AiSentenceCoachPage() {
  const [inputText, setInputText] = useState('わたしは まいあさ 7じに あさごはんを たべます。');
  const [targetLevel, setTargetLevel] = useState('N5');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [engineStatus, setEngineStatus] = useState(null);
  const [copied, setCopied] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);

  const audioTimerRef = useRef(null);
  const copyTimerRef = useRef(null);
  const isMountedRef = useRef(true);
  const analyzeSeqRef = useRef(0);

  useEffect(() => {
    isMountedRef.current = true;
    aiService.getStatus().then((status) => {
      if (isMountedRef.current) setEngineStatus(status);
    });

    handleAnalyze('わたしは まいあさ 7じに あさごはんを たべます。', 'N5');

    return () => {
      isMountedRef.current = false;
      analyzeSeqRef.current += 1;
      if (audioTimerRef.current) clearTimeout(audioTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleAnalyze = async (textToAnalyze = inputText, level = targetLevel) => {
    const text = textToAnalyze.trim();
    if (!text) return;

    const seq = ++analyzeSeqRef.current;
    setIsAnalyzing(true);
    try {
      const result = await aiService.checkSentence(text, level);
      if (!isMountedRef.current || analyzeSeqRef.current !== seq) return;
      setAnalysisResult(result);
    } catch (err) {
      if (!isMountedRef.current || analyzeSeqRef.current !== seq) return;
      console.error('Analysis error:', err);
    } finally {
      if (isMountedRef.current && analyzeSeqRef.current === seq) {
        setIsAnalyzing(false);
      }
    }
  };

  const handleSelectExample = (example) => {
    setInputText(example.japanese);
    handleAnalyze(example.japanese, targetLevel);
  };

  const handlePlayAudio = (text) => {
    if (!text) return;
    if (audioTimerRef.current) clearTimeout(audioTimerRef.current);
    setAudioPlaying(true);
    speakJapanese(text);
    audioTimerRef.current = setTimeout(() => setAudioPlaying(false), 1400);
  };

  const handleCopy = async (text) => {
    if (!text) return;
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        if (!isMountedRef.current) return;
        setCopied(true);
        copyTimerRef.current = setTimeout(() => {
          if (isMountedRef.current) setCopied(false);
        }, 2000);
      }
    } catch (err) {
      console.warn('Clipboard copy failed:', err);
    }
  };

  const statusTone =
    engineStatus?.isRunning && engineStatus?.isReady
      ? 'online'
      : engineStatus?.isRunning
      ? 'warming'
      : 'offline';

  const statusLabel =
    statusTone === 'online'
      ? `Local AI Ready (127.0.0.1:${engineStatus?.port || 8080})`
      : statusTone === 'warming'
      ? 'AI Warming Up (Rule Coach Active)'
      : 'Offline Heuristic Coach';

  return (
    <div className="coach-page-container">
      {/* Header Banner */}
      <header className="coach-hero-banner">
        <div className="coach-hero-content">
          <div className="coach-badge-row">
            <span className="coach-badge-pill">
              <AiOutlineThunderbolt size={15} />
              <span>Offline Local SLM</span>
            </span>
            <span className="coach-status-pill">
              <span className={`status-dot-${statusTone === 'online' ? 'active' : statusTone}`} />
              <span>{statusLabel}</span>
            </span>
          </div>

          <h1 className="coach-hero-title">AI Japanese Sentence Coach</h1>
          <p className="coach-hero-subtitle">
            Compose or paste any Japanese sentence. Get instant grammatical breakdown, particle usage analysis,
            politeness verification, and native phrasing recommendations.
          </p>
        </div>
      </header>

      {/* Preset Example Chips */}
      <section className="coach-preset-section">
        <span className="preset-section-label">Try Example Sentences:</span>
        <div className="preset-chips-scroll">
          {AI_CONFIG.sentenceCoachExamples.map((ex, idx) => (
            <button
              key={idx}
              type="button"
              className={`preset-chip ${inputText === ex.japanese ? 'active' : ''}`}
              onClick={() => handleSelectExample(ex)}
            >
              <span className="preset-chip-title">{ex.title}</span>
              <span className="preset-chip-japanese">{ex.japanese}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Main Work Area */}
      <div className="coach-main-grid">
        {/* Left Column: Input Panel */}
        <div className="coach-input-panel">
          <div className="panel-header">
            <div className="panel-title-group">
              <AiOutlineEdit size={18} />
              <h3>Your Japanese Sentence</h3>
            </div>
            <div className="level-selector-group">
              <span className="level-select-label">Target:</span>
              <select
                className="coach-level-select"
                aria-label="Target JLPT Level"
                value={targetLevel}
                onChange={(e) => setTargetLevel(e.target.value)}
              >
                <option value="N5">JLPT N5 (Beginner)</option>
                <option value="N4">JLPT N4 (Elementary)</option>
                <option value="N3">JLPT N3 (Intermediate)</option>
              </select>
            </div>
          </div>

          <div className="input-textarea-wrapper">
            <textarea
              className="coach-textarea"
              aria-label="Japanese sentence input"
              rows={4}
              placeholder="Type your sentence here in Japanese (e.g. わたしは まいにち 日本語を 勉強します)..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
          </div>

          <div className="input-action-bar">
            <div className="input-auxiliary-actions">
              <button
                type="button"
                className={`aux-btn ${audioPlaying ? 'active' : ''}`}
                onClick={() => handlePlayAudio(inputText)}
                disabled={!inputText.trim()}
                title="Listen to pronunciation"
              >
                <AiOutlineSound size={18} />
                <span>Play Sound</span>
              </button>
              <button
                type="button"
                className="aux-btn"
                onClick={() => setInputText('')}
                disabled={!inputText}
                title="Clear input"
              >
                <span>Clear</span>
              </button>
            </div>

            <button
              type="button"
              className="coach-submit-btn"
              onClick={() => handleAnalyze()}
              disabled={isAnalyzing || !inputText.trim()}
            >
              {isAnalyzing ? (
                <>
                  <AiOutlineReload className="spin-icon" size={18} />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <span>Analyze Sentence</span>
                  <AiOutlineArrowRight size={16} />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: AI Analysis Card */}
        <div className="coach-output-panel">
          {isAnalyzing ? (
            <div className="coach-loading-state">
              <div className="loading-spinner-ring" />
              <h3>AI Coach is analyzing sentence...</h3>
              <p>Examining particle syntax, verb conjugations, and stylistic naturalness.</p>
            </div>
          ) : analysisResult ? (
            <div className="coach-analysis-card">
              {/* Top Verdict Bar */}
              <div className="verdict-banner">
                <div className="verdict-info">
                  <div className="verdict-title-row">
                    <AiOutlineCheckCircle className="verdict-icon" size={22} />
                    <span className="verdict-title">{analysisResult.overallVerdict}</span>
                  </div>
                  <div className="verdict-meta-pills">
                    <span className="meta-pill politeness">{analysisResult.politenessLevel}</span>
                    <span className="meta-pill target-level">Target: {analysisResult.targetLevel || targetLevel}</span>
                    {analysisResult.score !== undefined && analysisResult.score !== null && (
                      <span className="meta-pill score">Score: {analysisResult.score}%</span>
                    )}
                  </div>
                </div>

                <div className="verdict-quick-actions">
                  <button
                    type="button"
                    className={`action-icon-btn ${audioPlaying ? 'playing' : ''}`}
                    onClick={() => handlePlayAudio(analysisResult.nativeAlternative || analysisResult.original)}
                    title="Play sentence audio"
                    aria-label="Play sentence audio"
                  >
                    <AiOutlineSound size={18} />
                  </button>
                  <button
                    type="button"
                    className="action-icon-btn"
                    onClick={() => handleCopy(analysisResult.nativeAlternative || analysisResult.original)}
                    title="Copy sentence"
                    aria-label="Copy sentence"
                  >
                    {copied ? <AiOutlineCheck size={18} /> : <AiOutlineCopy size={18} />}
                  </button>
                </div>
              </div>

              {analysisResult.isFallback && (
                <div className="coach-fallback-note">
                  <AiOutlineInfoCircle size={15} />
                  <span>Rule-based offline check active — start the local AI model for deeper nuance review.</span>
                </div>
              )}

              {Array.isArray(analysisResult.corrections) && analysisResult.corrections.length > 0 && (
                <div className="coach-corrections-box">
                  <div className="corrections-title">
                    <AiOutlineWarning size={16} />
                    <h4>Suggested Corrections</h4>
                  </div>
                  <ul className="corrections-list">
                    {analysisResult.corrections.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Native Phrasing Recommendation */}
              {analysisResult.nativeAlternative && (
                <div className="native-phrasing-box">
                  <div className="native-phrasing-label">
                    <span>Natural Japanese Phrasing:</span>
                  </div>
                  <div className="native-sentence-display">
                    {analysisResult.nativeAlternative}
                  </div>
                </div>
              )}

              {/* Particles Breakdown */}
              <div className="breakdown-block">
                <div className="block-title">
                  <AiOutlineInfoCircle size={16} />
                  <h4>Particle Usage Breakdown</h4>
                </div>

                {analysisResult.particles && analysisResult.particles.length > 0 ? (
                  <div className="particles-list">
                    {analysisResult.particles.map((p, idx) => (
                      <div key={idx} className="particle-item-card">
                        <div className="particle-badge-wrapper">
                          <span className="particle-badge">{p.particle}</span>
                          {p.romaji && <span className="particle-romaji">({p.romaji})</span>}
                        </div>
                        <div className="particle-details">
                          <span className="particle-role">{p.role}</span>
                          <p className="particle-note">{p.note}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="empty-subtext">No distinct grammatical particles detected in this snippet.</p>
                )}
              </div>

              {/* Grammar Points & Conjugations */}
              <div className="breakdown-block">
                <div className="block-title">
                  <AiOutlineCheckCircle size={16} />
                  <h4>Grammar & Conjugation Points</h4>
                </div>

                {analysisResult.grammarPoints && analysisResult.grammarPoints.length > 0 ? (
                  <div className="grammar-points-list">
                    {analysisResult.grammarPoints.map((g, idx) => (
                      <div key={idx} className="grammar-point-card">
                        <span className="grammar-point-name">{g.point}</span>
                        <p className="grammar-point-desc">{g.explanation}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="empty-subtext">Standard vocabulary structure.</p>
                )}
              </div>

              {/* Encouragement & Tips */}
              {analysisResult.encouragement && (
                <div className="coach-advice-box">
                  <span className="coach-advice-label">Coach Tip:</span>
                  <p className="coach-advice-text">{analysisResult.encouragement}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="coach-empty-state">
              <AiOutlineInfoCircle size={40} className="empty-state-icon" />
              <h3>Ready to analyze</h3>
              <p>Type a sentence on the left or select an example above to begin.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
