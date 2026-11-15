import React, { useState, useEffect } from 'react';
import {
  AiOutlineBulb,
  AiOutlineSound,
  AiOutlineBook,
  AiOutlineDelete,
  AiOutlineCheckCircle,
  AiOutlineWarning,
} from 'react-icons/ai';
import {
  speakJapanese,
  getVoiceSettings,
  setVoiceSettings,
  getAvailableWebVoices,
  checkVoicevoxServer,
} from '../utils/audio';
import './SettingsPage.css';

export default function SettingsPage({ settings = {}, onUpdateSetting, onResetProgress }) {
  const {
    darkMode = false,
    accent = 'orange',
    defaultPracticeMode = 'hiragana',
    showNotifications = true,
    autoLaunch = false,
    showRomaji = true,
    unlockAllLessons = false,
  } = settings;

  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const [voiceConfig, setVoiceConfigState] = useState(() => getVoiceSettings());
  const [webVoices, setWebVoices] = useState([]);
  const [voicevoxOnline, setVoicevoxOnline] = useState(null);
  const [isTestingVoice, setIsTestingVoice] = useState(false);

  useEffect(() => {
    setWebVoices(getAvailableWebVoices());
    if (voiceConfig.engine === 'voicevox') {
      checkVoicevoxServer(voiceConfig.voicevoxUrl).then(setVoicevoxOnline);
    }
  }, [voiceConfig.engine, voiceConfig.voicevoxUrl]);

  const updateVoiceSetting = (key, val) => {
    const updated = { ...voiceConfig, [key]: val };
    setVoiceConfigState(updated);
    setVoiceSettings(updated);
    if (key === 'voicevoxUrl' || key === 'engine') {
      checkVoicevoxServer(updated.voicevoxUrl).then(setVoicevoxOnline);
    }
  };

  const handleTestVoice = () => {
    setIsTestingVoice(true);
    speakJapanese('こんにちは！一緒に日本語を勉強しましょう！');
    setTimeout(() => setIsTestingVoice(false), 2200);
  };

  const handleConfirmReset = async () => {
    setIsResetting(true);
    try {
      if (onResetProgress) {
        await onResetProgress();
      }
      setResetSuccess(true);
      setShowConfirmReset(false);
      setTimeout(() => setResetSuccess(false), 5000);
    } catch (err) {
      console.error('Reset error:', err);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="page-content">
      <div className="settings-page-wrapper">
        <div className="settings-hero-header">
          <div>
            <h1>Settings & Preferences</h1>
            <p>Configure theme appearance, speech synthesis engines, and study defaults.</p>
          </div>
        </div>

        {/* 1. Theme & Appearance */}
        <section className="settings-section-card">
          <div className="settings-card-title-row">
            <div className="settings-card-icon">
              <AiOutlineBulb size={18} />
            </div>
            <div className="settings-card-title-text">
              <h2>Appearance & Display</h2>
              <p>Customize visual contrast and reading guides across the workspace.</p>
            </div>
          </div>

          <div className="settings-item-row">
            <div className="settings-item-info">
              <span className="settings-item-label">Dark Mode</span>
              <span className="settings-item-desc">
                Use high-contrast dark slate surfaces for comfortable low-light study.
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={darkMode}
              className={`settings-switch ${darkMode ? 'active' : ''}`}
              onClick={() => onUpdateSetting && onUpdateSetting('darkMode', !darkMode)}
            >
              <span className="settings-switch-thumb" />
            </button>
          </div>

          <div className="settings-item-row">
            <div className="settings-item-info">
              <span className="settings-item-label">Show Romaji Subtitles</span>
              <span className="settings-item-desc">
                Display Romanized pronunciation guides beneath Japanese sentences in lessons and quizzes.
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={showRomaji}
              className={`settings-switch ${showRomaji ? 'active' : ''}`}
              onClick={() => onUpdateSetting && onUpdateSetting('showRomaji', !showRomaji)}
            >
              <span className="settings-switch-thumb" />
            </button>
          </div>

          <div className="settings-item-row">
            <div className="settings-item-info">
              <span className="settings-item-label">Theme Accent Color</span>
              <span className="settings-item-desc">
                Primary highlight color for buttons, active states, and progress indicators.
              </span>
            </div>
            <select
              value={accent}
              onChange={(e) => onUpdateSetting && onUpdateSetting('accent', e.target.value)}
              className="settings-select-input"
            >
              <option value="orange">Sunset Orange (Default)</option>
              <option value="blue">Ocean Blue</option>
              <option value="green">Bamboo Green</option>
              <option value="purple">Wisteria Purple</option>
              <option value="pink">Sakura Pink</option>
            </select>
          </div>
        </section>

        {/* 2. Voiceover & Speech Synthesis */}
        <section className="settings-section-card">
          <div className="settings-card-title-row">
            <div className="settings-card-icon">
              <AiOutlineSound size={18} />
            </div>
            <div className="settings-card-title-text">
              <h2>Voiceover & Pronunciation</h2>
              <p>Configure speech synthesis engines, character personas, and local neural TTS.</p>
            </div>
          </div>

          <div className="settings-item-row">
            <div className="settings-item-info">
              <span className="settings-item-label">Speech Synthesis Engine</span>
              <span className="settings-item-desc">
                Choose built-in system speech or local neural TTS server (VOICEVOX / Style-Bert-VITS2).
              </span>
            </div>
            <select
              value={voiceConfig.engine}
              onChange={(e) => updateVoiceSetting('engine', e.target.value)}
              className="settings-select-input"
            >
              <option value="web_speech">Web Speech API (Built-in)</option>
              <option value="voicevox">VOICEVOX / Local Neural Server</option>
            </select>
          </div>

          {voiceConfig.engine === 'web_speech' ? (
            <>
              <div className="settings-item-row">
                <div className="settings-item-info">
                  <span className="settings-item-label">Voice Persona Preset</span>
                  <span className="settings-item-desc">
                    Adjusts pitch cadence and articulation speed for natural or expressive delivery.
                  </span>
                </div>
                <select
                  value={voiceConfig.persona}
                  onChange={(e) => updateVoiceSetting('persona', e.target.value)}
                  className="settings-select-input"
                >
                  <option value="natural">Natural Human (Default)</option>
                  <option value="anime_cheerful">Expressive High Pitch</option>
                  <option value="anime_calm">Calm & Composed</option>
                  <option value="slow_study">Beginner Slow & Articulated</option>
                </select>
              </div>

              {webVoices.length > 0 && (
                <div className="settings-item-row">
                  <div className="settings-item-info">
                    <span className="settings-item-label">Installed Japanese System Voice</span>
                    <span className="settings-item-desc">
                      Select a specific operating system voice installed on your device.
                    </span>
                  </div>
                  <select
                    value={voiceConfig.selectedWebVoice}
                    onChange={(e) => updateVoiceSetting('selectedWebVoice', e.target.value)}
                    className="settings-select-input"
                  >
                    <option value="">System Default / Best Match</option>
                    {webVoices.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.name} {v.isNatural ? '(Natural)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="settings-item-row">
                <div className="settings-item-info">
                  <span className="settings-item-label">Local Server Endpoint URL</span>
                  <span className="settings-item-desc">
                    REST API endpoint (VOICEVOX default: http://127.0.0.1:50021).
                  </span>
                </div>
                <input
                  type="text"
                  value={voiceConfig.voicevoxUrl}
                  onChange={(e) => updateVoiceSetting('voicevoxUrl', e.target.value)}
                  className="settings-text-input"
                />
              </div>

              <div className="settings-item-row">
                <div className="settings-item-info">
                  <span className="settings-item-label">Speaker Persona</span>
                  <span className="settings-item-desc">
                    Select neural character model ID from local VOICEVOX engine.
                  </span>
                </div>
                <select
                  value={voiceConfig.voicevoxSpeaker}
                  onChange={(e) => updateVoiceSetting('voicevoxSpeaker', parseInt(e.target.value, 10))}
                  className="settings-select-input"
                >
                  <option value="3">Zundamon (Normal)</option>
                  <option value="1">Zundamon (Sweet)</option>
                  <option value="7">Zundamon (energetic)</option>
                  <option value="2">Shikoku Metan (Normal)</option>
                  <option value="0">Shikoku Metan (Sweet)</option>
                  <option value="8">Kasukabe Tsumugi</option>
                  <option value="11">Kurono Takehiro (Male)</option>
                </select>
              </div>

              <div className="settings-item-row">
                <div className="settings-item-info">
                  <span className="settings-item-label">Neural Engine Status</span>
                  <span className="settings-item-desc">
                    Automatically falls back to Web Speech API if local server is unreachable.
                  </span>
                </div>
                <span className={`settings-status-pill ${voicevoxOnline ? 'online' : 'offline'}`}>
                  <span className="settings-status-dot" />
                  <span>
                    {voicevoxOnline === null
                      ? 'Checking...'
                      : voicevoxOnline
                      ? 'Server Online'
                      : 'Offline (Fallback Active)'}
                  </span>
                </span>
              </div>
            </>
          )}

          <div className="settings-item-row">
            <div className="settings-item-info">
              <span className="settings-item-label">Test Voice Output</span>
              <span className="settings-item-desc">
                Sample phrase: &ldquo;こんにちは！一緒に日本語を勉強しましょう！&rdquo;
              </span>
            </div>
            <button
              type="button"
              className="settings-action-btn"
              onClick={handleTestVoice}
              disabled={isTestingVoice}
            >
              <AiOutlineSound size={16} />
              <span>{isTestingVoice ? 'Playing Audio...' : 'Test Pronunciation'}</span>
            </button>
          </div>
        </section>

        {/* 3. Learning & Curriculum Defaults */}
        <section className="settings-section-card">
          <div className="settings-card-title-row">
            <div className="settings-card-icon">
              <AiOutlineBook size={18} />
            </div>
            <div className="settings-card-title-text">
              <h2>Curriculum & Study Preferences</h2>
              <p>Control lesson unlocking behavior, default script tabs, and desktop options.</p>
            </div>
          </div>

          <div className="settings-item-row">
            <div className="settings-item-info">
              <span className="settings-item-label">Default Character Script</span>
              <span className="settings-item-desc">
                Initial script selected when opening the character tables.
              </span>
            </div>
            <select
              value={defaultPracticeMode}
              onChange={(e) => onUpdateSetting && onUpdateSetting('defaultPracticeMode', e.target.value)}
              className="settings-select-input"
            >
              <option value="hiragana">Hiragana</option>
              <option value="katakana">Katakana</option>
              <option value="kanji">Kanji (JLPT N5-N4)</option>
            </select>
          </div>

          <div className="settings-item-row">
            <div className="settings-item-info">
              <span className="settings-item-label">Unlock All Lessons & Levels</span>
              <span className="settings-item-desc">
                Bypass sequential quiz prerequisites to freely browse all N5, N4, and N3 lessons.
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={unlockAllLessons}
              className={`settings-switch ${unlockAllLessons ? 'active' : ''}`}
              onClick={() => onUpdateSetting && onUpdateSetting('unlockAllLessons', !unlockAllLessons)}
            >
              <span className="settings-switch-thumb" />
            </button>
          </div>

          <div className="settings-item-row">
            <div className="settings-item-info">
              <span className="settings-item-label">Review Notifications</span>
              <span className="settings-item-desc">
                Display desktop reminders when Spaced Repetition (SRS) reviews become due.
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={showNotifications}
              className={`settings-switch ${showNotifications ? 'active' : ''}`}
              onClick={() => onUpdateSetting && onUpdateSetting('showNotifications', !showNotifications)}
            >
              <span className="settings-switch-thumb" />
            </button>
          </div>

          <div className="settings-item-row">
            <div className="settings-item-info">
              <span className="settings-item-label">Launch at Startup</span>
              <span className="settings-item-desc">
                Start Hirakanjee automatically when you sign in to your computer.
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={autoLaunch}
              className={`settings-switch ${autoLaunch ? 'active' : ''}`}
              onClick={() => onUpdateSetting && onUpdateSetting('autoLaunch', !autoLaunch)}
            >
              <span className="settings-switch-thumb" />
            </button>
          </div>
        </section>

        {/* 4. Data & Reset */}
        <section className="settings-section-card danger-zone">
          <div className="settings-card-title-row">
            <div className="settings-card-icon">
              <AiOutlineDelete size={18} />
            </div>
            <div className="settings-card-title-text">
              <h2>Data & Storage Management</h2>
              <p>Manage local SQLite mastery records, SRS intervals, and quiz history.</p>
            </div>
          </div>

          {resetSuccess && (
            <div className="settings-status-pill online" style={{ alignSelf: 'flex-start' }}>
              <AiOutlineCheckCircle size={15} />
              <span>All learning progress has been reset to defaults.</span>
            </div>
          )}

          {!showConfirmReset ? (
            <div className="settings-item-row">
              <div className="settings-item-info">
                <span className="settings-item-label">Reset All Learning Progress</span>
                <span className="settings-item-desc">
                  Permanently clears all character mastery scores, SRS stages, mistake banks, and lesson completions.
                </span>
              </div>
              <button
                type="button"
                className="settings-action-btn danger"
                onClick={() => setShowConfirmReset(true)}
              >
                <AiOutlineDelete size={16} />
                <span>Reset Progress</span>
              </button>
            </div>
          ) : (
            <div className="settings-confirm-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#dc2626', fontWeight: 700 }}>
                <AiOutlineWarning size={18} />
                <span>Confirm Permanent Data Reset</span>
              </div>
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary, #475569)' }}>
                This action cannot be undone. All N5/N4/N3 quiz scores, SRS review schedules, and character mastery data will be wiped.
              </p>
              <div className="settings-confirm-actions">
                <button
                  type="button"
                  className="settings-action-btn danger"
                  onClick={handleConfirmReset}
                  disabled={isResetting}
                >
                  {isResetting ? 'Resetting...' : 'Yes, Wipe All Data'}
                </button>
                <button
                  type="button"
                  className="settings-action-btn"
                  onClick={() => setShowConfirmReset(false)}
                  disabled={isResetting}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
