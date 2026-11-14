import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AiOutlineSearch,
  AiOutlineClose,
  AiOutlineBook,
  AiOutlineThunderbolt,
  AiOutlineSound,
  AiOutlineEdit,
  AiOutlineSetting,
  AiOutlineArrowRight,
  AiOutlineFire,
} from 'react-icons/ai';
import { allN5Lessons } from '../data/n5/n5Curriculum';
import {
  n4GrammarLessons,
  n4VerbLessons,
  n4AdjectiveLessons,
  n4KanjiLessons,
  n4ListeningLessons,
  n4PracticeLessons,
} from '../data/n4/n4Curriculum';
import {
  n3GrammarLessons,
  n3KanjiVideoLessons,
  n3DrillLessons,
  n3StrategyLessons,
} from '../data/n3/n3Curriculum';
import './SpotlightSearchModal.css';

export default function SpotlightSearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Master index of all searchable items
  const masterIndex = useMemo(() => {
    const items = [];

    // Quick Tools
    items.push(
      {
        id: 'tool-hiragana',
        category: 'Quick Launch',
        title: 'Hiragana Study & Character Grid',
        subtitle: 'Practice all 46 gojuon characters with AI handwriting',
        path: '/learn/hiragana',
        icon: AiOutlineEdit,
        badge: 'Script',
      },
      {
        id: 'tool-katakana',
        category: 'Quick Launch',
        title: 'Katakana Study & Character Grid',
        subtitle: 'Master loanwords and angular script with stroke grading',
        path: '/learn/katakana',
        icon: AiOutlineEdit,
        badge: 'Script',
      },
      {
        id: 'tool-kanji',
        category: 'Quick Launch',
        title: 'Kanji Mastery Checklist',
        subtitle: 'Study essential N5 & N4 kanji readings and radicals',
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
      }
    );

    // JLPT N5 Lessons
    allN5Lessons.forEach((l) => {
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

    // JLPT N4 Lessons
    const allN4 = [
      ...n4GrammarLessons,
      ...n4VerbLessons,
      ...n4AdjectiveLessons,
      ...n4KanjiLessons,
      ...n4ListeningLessons,
      ...n4PracticeLessons,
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

    // JLPT N3 Lessons
    const allN3 = [
      ...n3GrammarLessons,
      ...n3KanjiVideoLessons,
      ...n3DrillLessons,
      ...n3StrategyLessons,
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

    return items;
  }, []);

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
      <div className="spotlight-modal" onClick={(e) => e.stopPropagation()}>
        {/* Search Bar Input */}
        <div className="spotlight-input-row">
          <AiOutlineSearch className="spotlight-search-icon" size={20} />
          <input
            ref={inputRef}
            type="text"
            className="spotlight-input"
            placeholder="Search lessons, grammar rules, kanji, particles... (e.g. 'verb', 'wa vs ga', 'te-form')"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
          />
          <span className="spotlight-esc-pill" onClick={onClose}>
            ESC
          </span>
        </div>

        {/* Results List */}
        <div className="spotlight-results-list">
          {filteredResults.length > 0 ? (
            filteredResults.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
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
                </div>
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
