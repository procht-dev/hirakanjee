import React, { useState, useEffect } from 'react';
import {
  AiOutlineSound,
  AiOutlinePlayCircle,
  AiOutlineArrowRight,
  AiOutlineWifi,
} from 'react-icons/ai';
import { speakJapanese } from '../../utils/audio';

/**
 * LessonSections component.
 * Renders the core lesson reading material: formula callouts, content paragraphs,
 * summary tables, example sentences with native audio playback, video drills,
 * and bottom CTA card.
 *
 * @param {Object} props
 * @param {Array} props.normalizedSections
 * @param {boolean} [props.shouldShowRomaji]
 * @param {Object} [props.currentLesson]
 * @param {Function} [props.onPlayAudio]
 * @param {Function} [props.onStartPractice]
 * @param {boolean} [props.isGeneratingQuiz]
 */
export default function LessonSections({
  normalizedSections = [],
  shouldShowRomaji = true,
  currentLesson,
  onPlayAudio,
  onStartPractice,
  isGeneratingQuiz = false,
}) {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine !== false : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <>
      {/* YouTube Video Drill Section */}
      {currentLesson?.video && (
        <div className="lesson-video-section">
          <div className="lesson-video-card">
            <div className="lesson-video-header">
              <div className="video-badge">
                <AiOutlinePlayCircle size={18} />
                <span>YouTube Video Drill • {currentLesson.video.drillType || 'Video Practice'}</span>
              </div>
              {currentLesson.video.duration && (
                <span className="video-duration-pill">{currentLesson.video.duration}</span>
              )}
            </div>

            <div className="lesson-video-player-wrap">
              {isOnline ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${currentLesson.video.youtubeId}`}
                  title={currentLesson.video.title || currentLesson.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="lesson-video-iframe"
                />
              ) : (
                <div
                  role="status"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '40px 24px',
                    textAlign: 'center',
                    gap: '10px',
                    background: 'var(--bg-card-subtle)',
                    border: '1px dashed var(--border-color)',
                    borderRadius: '12px',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <AiOutlineWifi size={28} style={{ color: 'var(--brand-primary)' }} />
                  <strong style={{ color: 'var(--text-primary)' }}>
                    Video Embed Requires Internet Connection
                  </strong>
                  <p style={{ margin: 0, maxWidth: '460px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                    You appear to be offline. The embedded YouTube drill cannot stream right now, but the lesson notes and interactive quiz below work 100% offline.
                  </p>
                </div>
              )}
            </div>

            <div className="lesson-video-footer">
              <div className="video-info">
                <h4>{currentLesson.video.title}</h4>
                <p>
                  Watch the video drill, pause to test your handwriting and recall, then complete the quiz below!
                </p>
              </div>
              <a
                href={currentLesson.video.url || `https://youtu.be/${currentLesson.video.youtubeId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary video-external-btn"
              >
                Open on YouTube <AiOutlineArrowRight size={14} />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Detailed Lesson Material Guide */}
      <div className="lesson-guide-container">
        {normalizedSections.map((section, secIdx) => (
          <div key={secIdx} className="lesson-section-card">
            <h2 className="section-title">{section.title}</h2>
            {section.content && (
              <div className="section-content-text">
                {section.content.split('\n').map((line, lIdx) => {
                  const trimmed = line.trim();
                  if (!trimmed) return <div key={lIdx} style={{ height: '8px' }} />;
                  if (
                    trimmed.startsWith('Structure Formula:') ||
                    trimmed.startsWith('Word Order:') ||
                    trimmed.startsWith('Pattern:')
                  ) {
                    return (
                      <div key={lIdx} className="formula-callout">
                        <strong>{trimmed}</strong>
                      </div>
                    );
                  }
                  return <p key={lIdx}>{line}</p>;
                })}
              </div>
            )}

            {/* Data Table */}
            {section.table && (
              <div className="lesson-table-wrapper">
                <table className="lesson-table">
                  <thead>
                    <tr>
                      {section.table.headers.map((h, hIdx) => (
                        <th key={hIdx}>{h}</th>
                      ))}
                      <th style={{ width: '64px', textAlign: 'center' }}>Audio</th>
                    </tr>
                  </thead>
                  <tbody>
                    {section.table.rows.map((row, rIdx) => {
                      const jpHeaderIdx = section.table.headers.findIndex((h) =>
                        /japan|kanji|hiragana|katakana|word|character|term|phrase|form/i.test(h)
                      );
                      let targetText = '';
                      if (jpHeaderIdx !== -1 && row[jpHeaderIdx]) {
                        targetText = String(row[jpHeaderIdx]);
                      } else {
                        const jpCell = row.find(
                          (c) => typeof c === 'string' && /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(c)
                        );
                        targetText = jpCell ? String(jpCell) : (row[1] || row[0] || '');
                      }
                      const cleanText = targetText
                        .replace(/\(.*?\)|（.*?）|\[[^\]]*\]/g, '')
                        .replace(/[〜~]/g, '')
                        .trim() || targetText;

                      return (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={
                                cIdx === 1 ? 'table-cell-jp' : cIdx === 0 ? 'table-cell-lead' : ''
                              }
                            >
                              {cell}
                            </td>
                          ))}
                          <td style={{ textAlign: 'center', width: '64px' }}>
                            <button
                              type="button"
                              className="table-audio-btn"
                              title={`Listen to ${cleanText || 'pronunciation'}`}
                              aria-label={`Listen to ${cleanText || 'pronunciation'}`}
                              onClick={() => {
                                if (cleanText) {
                                  if (onPlayAudio) {
                                    onPlayAudio(cleanText);
                                  } else {
                                    speakJapanese(cleanText);
                                  }
                                }
                              }}
                            >
                              <AiOutlineSound size={16} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Audio Pronunciation Examples */}
            {section.examples && section.examples.length > 0 && (
              <div className="examples-container">
                <h3 className="examples-header">Example Sentences & Pronunciation</h3>
                <div className="examples-list">
                  {section.examples.map((ex, exIdx) => {
                    const exampleJp = ex.jp || ex.ja || ex.japanese || '';
                    const cleanExampleTts = exampleJp
                      .replace(/\(.*?\)|（.*?）|\[[^\]]*\]/g, '')
                      .replace(/[〜~]/g, '')
                      .trim() || exampleJp;
                    return (
                      <div key={exIdx} className="example-card">
                        {onPlayAudio && (
                          <button
                            type="button"
                            className="audio-play-btn"
                            onClick={() => onPlayAudio(cleanExampleTts)}
                            title="Play Native Audio"
                            aria-label={`Play native audio for ${exampleJp}`}
                          >
                            <AiOutlineSound size={20} />
                          </button>
                        )}
                        <div className="example-details">
                          <div className="example-jp">{exampleJp}</div>
                          {shouldShowRomaji && ex.romaji && (
                            <div className="example-romaji">{ex.romaji}</div>
                          )}
                          <div className="example-en">{ex.en}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Bottom CTA */}
        {onStartPractice && (
          <div className="lesson-cta-card">
            <div className="lesson-cta-text">
              <h3>
                {currentLesson?.id === 'kanji-n5-mastery'
                  ? 'Ready to test your Kanji readings?'
                  : currentLesson?.id === 'listening-n5-mastery'
                    ? 'Ready to test your listening comprehension?'
                    : 'Ready to test what you learned?'}
              </h3>
              <p>
                {currentLesson?.id === 'kanji-n5-mastery'
                  ? 'Start a 10-question randomized reading quiz sampled across Kanji Parts 1–10!'
                  : currentLesson?.id === 'listening-n5-mastery'
                    ? 'Start a 10-question randomized listening test across Level 1, Level 2, and Te-form patterns!'
                    : 'Take the interactive practice session to test what you have learned and earn your mastery badge!'}
              </p>
            </div>
            <button
              type="button"
              className="btn-primary lesson-cta-btn"
              onClick={onStartPractice}
              disabled={isGeneratingQuiz}
              aria-busy={isGeneratingQuiz}
            >
              {isGeneratingQuiz
                ? 'Preparing Quiz...'
                : currentLesson?.id === 'kanji-n5-mastery'
                  ? 'Start Random Quiz'
                  : currentLesson?.id === 'listening-n5-mastery'
                    ? 'Start Listening Quiz'
                    : 'Start Practice Session'}{' '}
              <AiOutlineArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
