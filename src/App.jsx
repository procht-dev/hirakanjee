import React, { useState, useEffect, Suspense, lazy } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import AiConversationDrawer from './components/AiConversationDrawer';
import SpotlightSearchModal from './components/SpotlightSearchModal';
import UnifiedReviewModal from './components/srs/UnifiedReviewModal';
import { resetProgression } from './utils/progression';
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

const accentMap = {
  orange: '#ea580c',
  blue: '#3b82f6',
  green: '#22c55e',
  purple: '#8b5cf6',
  charcoal: '#4b5563',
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
          border: '3px solid rgba(234, 88, 12, 0.2)',
          borderTopColor: '#ea580c',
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

// Main App Router Component
function App() {
  const [settings, setSettings] = useState(() => {
    const initial = {
      darkMode: false,
      appearance: 'classic',
      accent: 'orange',
      defaultPracticeMode: 'hiragana',
      showNotifications: true,
      autoLaunch: false,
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

              // Cache to localStorage for instant startup next time
              try {
                for (const [k, v] of Object.entries(next)) {
                  localStorage.setItem(`hirakanjee_${k}`, JSON.stringify(v));
                }
              } catch (e) {}

              return next;
            });
          }
        })
        .catch(() => {});
    }
  }, []);

  // Globally sync theme-dark class on document body
  useEffect(() => {
    document.body.classList.toggle('theme-dark', settings.darkMode);
  }, [settings.darkMode]);

  // Globally sync accent color
  useEffect(() => {
    const color = accentMap[settings.accent] || '#ea580c';
    document.documentElement.style.setProperty('--accent-color', color);
    document.documentElement.style.setProperty('--accent-blue', color);
  }, [settings.accent]);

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

      resetProgression();

      const preserveSettings = [
        'hirakanjee_darkMode',
        'hirakanjee_appearance',
        'hirakanjee_accent',
        'hirakanjee_defaultPracticeMode',
        'hirakanjee_showNotifications',
        'hirakanjee_autoLaunch',
        'hirakanjee_showRomaji',
      ];

      const keysToRemove = [
        'hirakanjee_progression_v2',
        'hirakanjee_kanji_mastery',
        'hirakanjee_hiragana_mastery',
        'hirakanjee_katakana_mastery',
        'hirakanjee_lesson_progress',
        'hirakanjee_practice_logs',
        'hirakanjee_stats',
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
          <Suspense fallback={<PageLoadingFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/learn" element={<LearnPage />} />
              <Route path="/skill-tree" element={<SkillTreePage />} />
              <Route path="/learn/sentence-coach" element={<AiSentenceCoachPage />} />
              <Route path="/learn/n5/:lessonId" element={<N5LessonPage settings={settings} />} />
              <Route path="/learn/n4/:lessonId" element={<N5LessonPage settings={settings} />} />
              <Route path="/learn/n3/:lessonId" element={<N5LessonPage settings={settings} />} />
              <Route path="/learn/characters" element={<CharacterScriptsPage defaultTab="hiragana" />} />
              <Route path="/learn/hiragana" element={<CharacterScriptsPage defaultTab="hiragana" />} />
              <Route path="/learn/katakana" element={<CharacterScriptsPage defaultTab="katakana" />} />
              <Route path="/learn/kanji" element={<CharacterScriptsPage defaultTab="kanji" />} />
              <Route path="/learn/basic-sentences" element={<Navigate to="/learn/n5/basic-structure" replace />} />
              <Route path="/learn/adjectives" element={<Navigate to="/learn/n5/adj-i-and-na-104" replace />} />
              <Route path="/learn/verbs" element={<Navigate to="/learn/n5/verb-movement" replace />} />
              <Route path="/learn/particles" element={<Navigate to="/learn/n5/part-wa-ga" replace />} />
              <Route path="/learn/numbers-time" element={<Navigate to="/learn/n5/time-calendar" replace />} />
              <Route path="/learn/daily-life" element={<Navigate to="/learn/n5/vocab-802-core" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/reporting" element={<ReportingPage />} />
              <Route path="/practice" element={<Navigate to="/learn/hiragana" replace />} />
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
            </Routes>
          </Suspense>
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
