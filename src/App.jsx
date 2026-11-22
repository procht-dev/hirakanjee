import React, { useState, useEffect, Suspense, lazy } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import AiConversationDrawer from './components/AiConversationDrawer';
import SpotlightSearchModal from './components/SpotlightSearchModal';
import UnifiedReviewModal from './components/srs/UnifiedReviewModal';
import ErrorBoundary from './components/ErrorBoundary';
import { resetProgression, syncDbLessonProgress, syncDbExamProgress } from './utils/progression';
import { syncDbMistakeBank, clearMistakeBank } from './utils/mistakeBank';
import './App.css';

// Lazy-loaded page components for route-level code splitting & instantaneous startup
const HomePage = lazy(() => import('./pages/HomePage'));
const LearnPage = lazy(() => import('./pages/LearnPage'));
const SkillTreePage = lazy(() => import('./pages/SkillTreePage'));
const N5LessonPage = lazy(() => import('./pages/N5LessonPage'));
const CharacterScriptsPage = lazy(() => import('./pages/CharacterScriptsPage'));
const CharacterPracticePage = lazy(() => import('./pages/CharacterPracticePage'));
const ListenPage = lazy(() => import('./pages/ListenPage'));
const AiSentenceCoachPage = lazy(() => import('./pages/AiSentenceCoachPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ReportingPage = lazy(() => import('./pages/ReportingPage'));

const ACCENT_PRESETS = {
  orange: {
    primary: '#ea580c',
    darkPrimary: '#f97316',
    hover: '#c2410c',
    darkHover: '#fb923c',
    light: '#f97316',
    shadow: '#9a3412',
    rgb: '234, 88, 12',
    darkRgb: '249, 115, 22',
  },
  blue: {
    primary: '#2563eb',
    darkPrimary: '#60a5fa',
    hover: '#1d4ed8',
    darkHover: '#93c5fd',
    light: '#3b82f6',
    shadow: '#1e40af',
    rgb: '37, 99, 235',
    darkRgb: '96, 165, 250',
  },
  green: {
    primary: '#16a34a',
    darkPrimary: '#4ade80',
    hover: '#15803d',
    darkHover: '#86efac',
    light: '#22c55e',
    shadow: '#166534',
    rgb: '22, 163, 74',
    darkRgb: '74, 222, 128',
  },
  purple: {
    primary: '#7c3aed',
    darkPrimary: '#a78bfa',
    hover: '#6d28d9',
    darkHover: '#c4b5fd',
    light: '#8b5cf6',
    shadow: '#5b21b6',
    rgb: '124, 58, 237',
    darkRgb: '167, 139, 250',
  },
  pink: {
    primary: '#db2777',
    darkPrimary: '#f472b6',
    hover: '#be185d',
    darkHover: '#f9a8d4',
    light: '#ec4899',
    shadow: '#9d174d',
    rgb: '219, 39, 119',
    darkRgb: '244, 114, 182',
  },
  charcoal: {
    primary: '#475569',
    darkPrimary: '#94a3b8',
    hover: '#334155',
    darkHover: '#cbd5e1',
    light: '#64748b',
    shadow: '#1e293b',
    rgb: '71, 85, 105',
    darkRgb: '148, 163, 184',
  },
};

// Minimalist smooth loading fallback during route transitions
function PageLoadingFallback() {
  return (
    <div
      className="page-content"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
      }}
    >
      <div
        style={{
          width: 38,
          height: 38,
          border: '3px solid var(--brand-subtle, rgba(234, 88, 12, 0.2))',
          borderTopColor: 'var(--brand-primary, #ea580c)',
          borderRadius: '50%',
          animation: 'spin 0.75s linear infinite',
        }}
      />
    </div>
  );
}

// Scroll to top of both window and the scrollable .app-main container on route change
function ScrollToTop() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    const appMain = document.querySelector('.app-main');
    if (appMain) {
      appMain.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      appMain.scrollTop = 0;
    }
  }, [pathname, search]);

  return null;
}

function RouteErrorBoundary({ children }) {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  return (
    <ErrorBoundary resetKey={`${pathname}${search}`} onGoHome={() => navigate('/')}>
      {children}
    </ErrorBoundary>
  );
}

// Main App Router Component
function App() {
  const [settings, setSettings] = useState(() => {
    const initial = {
      darkMode: false,
      appearance: 'classic',
      accent: 'orange',
      defaultPracticeMode: 'hiragana',
      showRomaji: true,
      unlockAllLessons: false,
    };
    try {
      for (const k of Object.keys(initial)) {
        const cached = localStorage.getItem(`hirakanjee_${k}`);
        if (cached !== null) {
          initial[k] = JSON.parse(cached);
        }
      }
    } catch (e) {}
    return initial;
  });

  // Load persistent settings from SQLite database on app startup
  useEffect(() => {
    if (window.db?.getSettings) {
      window.db
        .getSettings()
        .then((saved) => {
          if (saved) {
            let unlockChanged = false;
            try {
              const cachedUnlock = localStorage.getItem('hirakanjee_unlockAllLessons');
              const prevUnlock = cachedUnlock !== null ? JSON.parse(cachedUnlock) : false;
              if (saved.unlockAllLessons !== undefined && saved.unlockAllLessons !== prevUnlock) {
                unlockChanged = true;
              }
            } catch (e) {}

            setSettings((prev) => {
              const next = { ...prev };
              if (typeof saved.darkMode === 'boolean') next.darkMode = saved.darkMode;
              if (saved.appearance) next.appearance = saved.appearance;
              if (saved.accent) next.accent = saved.accent;
              if (saved.defaultPracticeMode) next.defaultPracticeMode = saved.defaultPracticeMode;
              if (saved.showNotifications !== undefined) next.showNotifications = saved.showNotifications;
              if (saved.autoLaunch !== undefined) next.autoLaunch = saved.autoLaunch;
              if (saved.showRomaji !== undefined) next.showRomaji = saved.showRomaji;
              if (saved.unlockAllLessons !== undefined) next.unlockAllLessons = saved.unlockAllLessons;

              // Hydrate SQLite-backed progression & mistake bank if localStorage was empty/stale
              if (saved.progression_exams) {
                syncDbExamProgress(saved.progression_exams);
              }
              if (saved.mistake_bank) {
                syncDbMistakeBank(saved.mistake_bank);
              }

              // Cache to localStorage for instant startup next time
              try {
                for (const [k, v] of Object.entries(next)) {
                  localStorage.setItem(`hirakanjee_${k}`, JSON.stringify(v));
                }
              } catch (e) {}

              return next;
            });

            if (unlockChanged) {
              try {
                localStorage.setItem('hirakanjee_unlockAllLessons', JSON.stringify(saved.unlockAllLessons));
              } catch (e) {}
              window.dispatchEvent(new CustomEvent('progressionUpdated'));
            }
          }
        })
        .catch(() => {});
    }
    if (window.db?.getLessonProgress) {
      window.db
        .getLessonProgress()
        .then((prog) => {
          if (prog) syncDbLessonProgress(prog);
        })
        .catch(() => {});
    }
  }, []);

  // Globally sync theme-dark class on document body
  useEffect(() => {
    document.body.classList.toggle('theme-dark', settings.darkMode);
  }, [settings.darkMode]);

  // Globally sync accent & brand color tokens across CSS variables
  useEffect(() => {
    const preset = ACCENT_PRESETS[settings.accent] || ACCENT_PRESETS.orange;
    const isDark = Boolean(settings.darkMode);
    const primary = isDark ? preset.darkPrimary : preset.primary;
    const hover = isDark ? preset.darkHover : preset.hover;
    const rgb = isDark ? preset.darkRgb : preset.rgb;
    const rootStyle = document.documentElement.style;

    rootStyle.setProperty('--brand-primary', primary);
    rootStyle.setProperty('--brand-primary-hover', hover);
    rootStyle.setProperty('--brand-gradient', `linear-gradient(135deg, ${preset.primary} 0%, ${preset.light} 100%)`);
    rootStyle.setProperty('--brand-subtle', `rgba(${rgb}, ${isDark ? 0.16 : 0.1})`);
    rootStyle.setProperty('--brand-border', `rgba(${rgb}, ${isDark ? 0.35 : 0.25})`);
    rootStyle.setProperty('--accent-color', primary);
    rootStyle.setProperty('--accent-blue', primary);
    rootStyle.setProperty('--accent-orange', primary);
    rootStyle.setProperty('--accent-orange-light', preset.light);
    rootStyle.setProperty('--accent-orange-shadow', preset.shadow);
  }, [settings.accent, settings.darkMode]);

  // Globally sync appearance attribute
  useEffect(() => {
    document.body.setAttribute('data-appearance', settings.appearance);
  }, [settings.appearance]);

  // Listen for setting updates dispatched from child components
  useEffect(() => {
    const handleRemoteSettingUpdate = (e) => {
      if (e?.detail?.key) {
        setSettings((prev) => ({ ...prev, [e.detail.key]: e.detail.value }));
      }
    };
    window.addEventListener('hirakanjee_setting_updated', handleRemoteSettingUpdate);
    return () => window.removeEventListener('hirakanjee_setting_updated', handleRemoteSettingUpdate);
  }, []);

  const handleUpdateSetting = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    try {
      localStorage.setItem(`hirakanjee_${key}`, JSON.stringify(value));
    } catch (e) {}
    if (window.db?.saveSetting) {
      window.db.saveSetting(key, value).catch(() => {});
    }
    window.dispatchEvent(
      new CustomEvent('hirakanjee_setting_updated', {
        detail: { key, value },
      })
    );
    if (key === 'unlockAllLessons') {
      window.dispatchEvent(new CustomEvent('progressionUpdated'));
      window.dispatchEvent(new CustomEvent('hirakanjee_global_reset'));
    }
  };

  const handleResetProgress = async () => {
    try {
      if (window.db?.resetAllProgress) {
        await window.db.resetAllProgress();
      }

      clearMistakeBank();

      const preserveSettings = [
        'hirakanjee_darkMode',
        'hirakanjee_appearance',
        'hirakanjee_accent',
        'hirakanjee_defaultPracticeMode',
        'hirakanjee_showNotifications',
        'hirakanjee_autoLaunch',
        'hirakanjee_showRomaji',
        'hirakanjee_unlockAllLessons',
        'hirakanjee_voice_settings',
      ];

      const keysToRemove = [
        'hirakanjee_progression_v2',
        'hirakanjee_kanji_mastery',
        'hirakanjee_hiragana_mastery',
        'hirakanjee_katakana_mastery',
        'hirakanjee_lesson_progress',
        'hirakanjee_practice_logs',
        'hirakanjee_stats',
        'hirakanjee_mistake_bank_v1',
      ];
      keysToRemove.forEach((k) => {
        try {
          localStorage.removeItem(k);
        } catch (e) {}
      });

      try {
        for (let i = localStorage.length - 1; i >= 0; i--) {
          const k = localStorage.key(i);
          if (k && k.startsWith('hirakanjee_') && !preserveSettings.includes(k)) {
            localStorage.removeItem(k);
          }
        }
      } catch (e) {}

      resetProgression();

      window.dispatchEvent(new CustomEvent('hirakanjee_global_reset'));
      return true;
    } catch (err) {
      console.error('Failed to reset progress:', err);
      return false;
    }
  };

  const [isConversationDrawerOpen, setIsConversationDrawerOpen] = useState(false);
  const [isSpotlightOpen, setIsSpotlightOpen] = useState(false);
  const [isUnifiedReviewOpen, setIsUnifiedReviewOpen] = useState(false);

  useEffect(() => {
    const handleOpenDialogue = () => setIsConversationDrawerOpen(true);
    const handleOpenSpotlight = () => setIsSpotlightOpen(true);
    const handleOpenReview = () => setIsUnifiedReviewOpen(true);

    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSpotlightOpen((prev) => !prev);
      }
    };

    window.addEventListener('hirakanjee_open_ai_dialogue', handleOpenDialogue);
    window.addEventListener('hirakanjee_open_spotlight', handleOpenSpotlight);
    window.addEventListener('hirakanjee_open_unified_review', handleOpenReview);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('hirakanjee_open_ai_dialogue', handleOpenDialogue);
      window.removeEventListener('hirakanjee_open_spotlight', handleOpenSpotlight);
      window.removeEventListener('hirakanjee_open_unified_review', handleOpenReview);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <Router>
      <ScrollToTop />
      <div className="app-container">
        <Sidebar />
        <main className="app-main">
          <RouteErrorBoundary>
            <Suspense fallback={<PageLoadingFallback />}>
              <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/learn" element={<LearnPage />} />
              <Route path="/skill-tree" element={<SkillTreePage />} />
              <Route path="/learn/sentence-coach" element={<AiSentenceCoachPage />} />
              <Route path="/learn/n5/:lessonId" element={<N5LessonPage settings={settings} />} />
              <Route path="/learn/n4/:lessonId" element={<N5LessonPage settings={settings} />} />
              <Route path="/learn/n3/:lessonId" element={<N5LessonPage settings={settings} />} />
              <Route
                path="/learn/characters"
                element={<CharacterScriptsPage defaultTab={settings.defaultPracticeMode || 'hiragana'} />}
              />
              <Route path="/learn/hiragana" element={<CharacterScriptsPage defaultTab="hiragana" />} />
              <Route path="/learn/katakana" element={<CharacterScriptsPage defaultTab="katakana" />} />
              <Route path="/learn/kanji" element={<CharacterScriptsPage defaultTab="kanji" />} />
              <Route path="/learn/basic-sentences" element={<Navigate to="/learn/n5/basic-structure" replace />} />
              <Route path="/learn/adjectives" element={<Navigate to="/learn/n5/adj-list" replace />} />
              <Route path="/learn/verbs" element={<Navigate to="/learn/n5/verb-movement" replace />} />
              <Route path="/learn/particles" element={<Navigate to="/learn/n5/part-wa-ga" replace />} />
              <Route path="/learn/numbers-time" element={<Navigate to="/learn/n5/telling-time" replace />} />
              <Route path="/learn/daily-life" element={<Navigate to="/learn/n5/vocab-802-core" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/reporting" element={<ReportingPage />} />
              <Route path="/practice" element={<Navigate to={`/learn/${settings.defaultPracticeMode || 'hiragana'}`} replace />} />
              <Route path="/listen" element={<ListenPage />} />
              <Route path="/learn/practice/:script/:char" element={<CharacterPracticePage />} />
              <Route path="/folders" element={<Navigate to="/dashboard" replace />} />
              <Route path="/folders/*" element={<Navigate to="/dashboard" replace />} />
              <Route
                path="/settings"
                element={
                  <SettingsPage
                    settings={settings}
                    onUpdateSetting={handleUpdateSetting}
                    onResetProgress={handleResetProgress}
                  />
                }
              />
              <Route
                path="*"
                element={
                  <div className="page-content" style={{ maxWidth: '640px', margin: '48px auto', textAlign: 'center' }}>
                    <h2 style={{ marginBottom: '8px' }}>Page Not Found</h2>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
                      The page you requested does not exist in Hirakanjee.
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
                      <Link to="/" className="btn-primary">Return Home</Link>
                      <Link to="/learn" className="btn-secondary">Browse Curriculum</Link>
                    </div>
                  </div>
                }
              />
            </Routes>
            </Suspense>
          </RouteErrorBoundary>
        </main>
        <AiConversationDrawer
          isOpen={isConversationDrawerOpen}
          onClose={() => setIsConversationDrawerOpen(false)}
        />
        <SpotlightSearchModal
          isOpen={isSpotlightOpen}
          onClose={() => setIsSpotlightOpen(false)}
        />
        <UnifiedReviewModal
          isOpen={isUnifiedReviewOpen}
          onClose={() => setIsUnifiedReviewOpen(false)}
        />
      </div>
    </Router>
  );
}

export default App;
