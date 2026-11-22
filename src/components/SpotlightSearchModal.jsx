import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AiOutlineSearch,
  AiOutlineBook,
  AiOutlineThunderbolt,
  AiOutlineSound,
  AiOutlineEdit,
  AiOutlineSetting,
  AiOutlineArrowRight,
} from 'react-icons/ai';
import './SpotlightSearchModal.css';

const QUICK_LAUNCH_ITEMS = [
  {
    id: 'tool-hiragana',
    category: 'Quick Launch',
    title: 'Hiragana Study & Character Grid',
    subtitle: 'Practice all 71 Hiragana characters with AI handwriting',
    path: '/learn/hiragana',
    icon: AiOutlineEdit,
    badge: 'Script',
  },
  {
    id: 'tool-katakana',
    category: 'Quick Launch',
    title: 'Katakana Study & Character Grid',
    subtitle: 'Master all 71 Katakana characters, loanwords, and stroke grading',
    path: '/learn/katakana',
    icon: AiOutlineEdit,
    badge: 'Script',
  },
  {
    id: 'tool-kanji',
    category: 'Quick Launch',
    title: 'Kanji Mastery Checklist',
    subtitle: 'Study all 253 N5 & N4 kanji readings, radicals, and writing drills',
    path: '/learn/kanji',
    icon: AiOutlineBook,
    badge: 'Kanji',
  },
  {
    id: 'tool-sentence-coach',
    category: 'Quick Launch',
    title: 'AI Sentence Coach',
    subtitle: 'Check grammar, particle accuracy, and native phrasing',
    path: '/learn/sentence-coach',
    icon: AiOutlineThunderbolt,
    badge: 'AI Tool',
  },
  {
    id: 'tool-listen',
    category: 'Quick Launch',
    title: 'Audio Listening Lab',
    subtitle: 'Conversational audio tasks and pronunciation drills',
    path: '/listen',
    icon: AiOutlineSound,
    badge: 'Audio',
  },
  {
    id: 'tool-settings',
    category: 'Quick Launch',
    title: 'Settings & Voice Preferences',
    subtitle: 'Configure speech synthesis engine, anime personas, and theme',
    path: '/settings',
    icon: AiOutlineSetting,
    badge: 'Settings',
  },
];

let cachedCurriculumItems = null;

async function loadCurriculumSearchIndex() {
  if (cachedCurriculumItems) return cachedCurriculumItems;

  const [n5Mod, n4Mod, n3Mod] = await Promise.all([
    import('../data/n5/n5Curriculum'),
    import('../data/n4/n4Curriculum'),
    import('../data/n3/n3Curriculum'),
  ]);

  const items = [];

  (n5Mod.allN5Lessons || []).forEach((l) => {
    items.push({
      id: `n5-${l.id}`,
      category: 'JLPT N5 Lessons',
      title: l.title || l.shortTitle,
      subtitle: l.subtitle || l.formula || '',
      path: `/learn/n5/${l.id}`,
      icon: AiOutlineBook,
      badge: `N5 L${l.number}`,
      tags: [l.shortTitle, l.formula, l.category].filter(Boolean).join(' '),
    });
  });
  if (n5Mod.n5LevelExamLesson && !(n5Mod.allN5Lessons || []).some((l) => l.id === n5Mod.n5LevelExamLesson.id)) {
    const ex = n5Mod.n5LevelExamLesson;
    items.push({
      id: `n5-${ex.id}`,
      category: 'JLPT Capstone Exams',
      title: ex.title || 'JLPT N5 Comprehensive Level Exam',
      subtitle: ex.subtitle || '25-question capstone certification exam',
      path: `/learn/n5/${ex.id}`,
      icon: AiOutlineThunderbolt,
      badge: 'N5 Exam',
      tags: 'n5 exam capstone certification test',
    });
  }

  const allN4 = [
    ...(n4Mod.n4GrammarLessons || []),
    ...(n4Mod.n4VerbLessons || []),
    ...(n4Mod.n4AdjectiveLessons || []),
    ...(n4Mod.n4KanjiLessons || []),
    ...(n4Mod.n4ListeningLessons || []),
    ...(n4Mod.n4PracticeLessons || []),
  ];
  allN4.forEach((l) => {
    items.push({
      id: `n4-${l.id}`,
      category: 'JLPT N4 Lessons',
      title: l.title || l.shortTitle,
      subtitle: l.subtitle || l.formula || '',
      path: `/learn/n4/${l.id}`,
      icon: AiOutlineBook,
      badge: 'N4',
      tags: [l.shortTitle, l.formula, l.category].filter(Boolean).join(' '),
    });
  });
  if (n4Mod.n4LevelExamLesson) {
    const ex = n4Mod.n4LevelExamLesson;
    items.push({
      id: `n4-${ex.id}`,
      category: 'JLPT Capstone Exams',
      title: ex.title || 'JLPT N4 Comprehensive Level Exam',
      subtitle: ex.subtitle || '25-question capstone certification exam',
      path: `/learn/n4/${ex.id}`,
      icon: AiOutlineThunderbolt,
      badge: 'N4 Exam',
      tags: 'n4 exam capstone certification test',
    });
  }

  const allN3 = [
    ...(n3Mod.n3GrammarLessons || []),
    ...(n3Mod.n3KanjiVideoLessons || []),
    ...(n3Mod.n3DrillLessons || []),
    ...(n3Mod.n3StrategyLessons || []),
  ];
  allN3.forEach((l) => {
    items.push({
      id: `n3-${l.id}`,
      category: 'JLPT N3 Lessons',
      title: l.title || l.shortTitle,
      subtitle: l.subtitle || l.formula || '',
      path: `/learn/n3/${l.id}`,
      icon: AiOutlineBook,
      badge: 'N3',
      tags: [l.shortTitle, l.formula, l.category].filter(Boolean).join(' '),
    });
  });
  if (n3Mod.n3LevelExamLesson) {
    const ex = n3Mod.n3LevelExamLesson;
    items.push({
      id: `n3-${ex.id}`,
      category: 'JLPT Capstone Exams',
      title: ex.title || 'JLPT N3 Comprehensive Level Exam',
      subtitle: ex.subtitle || '25-question capstone certification exam',
      path: `/learn/n3/${ex.id}`,
      icon: AiOutlineThunderbolt,
      badge: 'N3 Exam',
      tags: 'n3 exam capstone certification test',
    });
  }

  cachedCurriculumItems = items;
  return items;
}

export default function SpotlightSearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [curriculumItems, setCurriculumItems] = useState(() => cachedCurriculumItems || []);
  const inputRef = useRef(null);
  const focusTimerRef = useRef(null);
  const navigate = useNavigate();

  // Focus input & lazily hydrate curriculum search index only when opened
  useEffect(() => {
    if (!isOpen) return undefined;

    let active = true;
    setQuery('');
    setSelectedIndex(0);
    focusTimerRef.current = setTimeout(() => inputRef.current?.focus(), 50);

    if (!cachedCurriculumItems) {
      loadCurriculumSearchIndex()
        .then((loaded) => {
          if (active) setCurriculumItems(loaded);
        })
        .catch(() => {});
    }

    return () => {
      active = false;
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
    };
  }, [isOpen]);

  const masterIndex = useMemo(() => [...QUICK_LAUNCH_ITEMS, ...curriculumItems], [curriculumItems]);

  // Filtered search results
  const filteredResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Return top quick tools and first few N5 lessons
      return masterIndex.slice(0, 8);
    }
    return masterIndex
      .filter((item) => {
        const titleMatch = item.title?.toLowerCase().includes(q);
        const subMatch = item.subtitle?.toLowerCase().includes(q);
        const tagMatch = item.tags?.toLowerCase().includes(q);
        return titleMatch || subMatch || tagMatch;
      })
      .slice(0, 12);
  }, [masterIndex, query]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((idx) => (idx + 1 < filteredResults.length ? idx + 1 : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((idx) => (idx - 1 >= 0 ? idx - 1 : filteredResults.length - 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const selected = filteredResults[selectedIndex];
        if (selected) {
          navigate(selected.path);
          onClose();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredResults, selectedIndex, navigate, onClose]);

  if (!isOpen) return null;

  return (
    <div className="spotlight-backdrop" onClick={onClose}>
      <div
        className="spotlight-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Quick curriculum search"
      >
        {/* Search Bar Input */}
        <div className="spotlight-input-row">
          <AiOutlineSearch className="spotlight-search-icon" size={20} />
          <input
            ref={inputRef}
            type="text"
            className="spotlight-input"
            aria-label="Search lessons, grammar rules, kanji, particles"
            placeholder="Search lessons, grammar rules, kanji, particles... (e.g. 'verb', 'wa vs ga', 'te-form')"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
          />
          <button
            type="button"
            className="spotlight-esc-pill"
            onClick={onClose}
            aria-label="Close search"
          >
            ESC
          </button>
        </div>

        {/* Results List */}
        <div className="spotlight-results-list" role="listbox" aria-label="Search results">
          {filteredResults.length > 0 ? (
            filteredResults.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === selectedIndex;
              return (
                <button
                  type="button"
                  key={item.id}
                  role="option"
                  aria-selected={isSelected}
                  className={`spotlight-item ${isSelected ? 'selected' : ''}`}
                  onClick={() => {
                    navigate(item.path);
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                >
                  <div className="spotlight-item-icon">
                    <Icon size={18} />
                  </div>
                  <div className="spotlight-item-text">
                    <div className="item-title-row">
                      <span className="item-title">{item.title}</span>
                      <span className="item-badge">{item.badge}</span>
                    </div>
                    {item.subtitle && <span className="item-sub">{item.subtitle}</span>}
                  </div>
                  <AiOutlineArrowRight className="spotlight-arrow" size={14} />
                </button>
              );
            })
          ) : (
            <div className="spotlight-empty-state">
              <p>No results found for "{query}".</p>
              <span>Try searching for 'particles', 'adjectives', 'past tense', or 'kanji'.</span>
            </div>
          )}
        </div>

        {/* Footer Shortcut Hints */}
        <div className="spotlight-footer">
          <div className="shortcut-hint">
            <kbd>↑</kbd> <kbd>↓</kbd> Navigate
          </div>
          <div className="shortcut-hint">
            <kbd>↵</kbd> Select
          </div>
          <div className="shortcut-hint">
            <kbd>ESC</kbd> Close
          </div>
        </div>
      </div>
    </div>
  );
}
