import React, { useState, useMemo, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AiOutlineArrowLeft,
  AiOutlineSound,
  AiOutlineSearch,
  AiOutlineEye,
  AiOutlineEyeInvisible,
  AiOutlineLock,
  AiOutlineCheck,
  AiOutlineThunderbolt,
} from 'react-icons/ai';
import ScriptGrid from '../components/ScriptGrid';
import TimedFlashcardModal from '../components/character/TimedFlashcardModal';
import { kanjiAllData, KANJI_AREAS } from '../data/kanjiAllData';
import { speakJapanese } from '../utils/audio';
import { getStoredProgression, isKanjiUnlocked } from '../utils/progression';
import './KanjiPage.css';
import './CharacterScriptsPage.css';

// -------------------------------------------------------------
// Hiragana Syllabary Data
// -------------------------------------------------------------
const hiraganaBasic = [
  { char: 'あ', romaji: 'a' }, { char: 'い', romaji: 'i' }, { char: 'う', romaji: 'u' }, { char: 'え', romaji: 'e' }, { char: 'お', romaji: 'o' },
  { char: 'か', romaji: 'ka' }, { char: 'き', romaji: 'ki' }, { char: 'く', romaji: 'ku' }, { char: 'け', romaji: 'ke' }, { char: 'こ', romaji: 'ko' },
  { char: 'さ', romaji: 'sa' }, { char: 'し', romaji: 'shi' }, { char: 'す', romaji: 'su' }, { char: 'せ', romaji: 'se' }, { char: 'そ', romaji: 'so' },
  { char: 'た', romaji: 'ta' }, { char: 'ち', romaji: 'chi' }, { char: 'つ', romaji: 'tsu' }, { char: 'て', romaji: 'te' }, { char: 'と', romaji: 'to' },
  { char: 'な', romaji: 'na' }, { char: 'に', romaji: 'ni' }, { char: 'ぬ', romaji: 'nu' }, { char: 'ね', romaji: 'ne' }, { char: 'の', romaji: 'no' },
  { char: 'は', romaji: 'ha' }, { char: 'ひ', romaji: 'hi' }, { char: 'ふ', romaji: 'fu' }, { char: 'へ', romaji: 'he' }, { char: 'ほ', romaji: 'ho' },
  { char: 'ま', romaji: 'ma' }, { char: 'み', romaji: 'mi' }, { char: 'む', romaji: 'mu' }, { char: 'め', romaji: 'me' }, { char: 'も', romaji: 'mo' },
  { char: 'や', romaji: 'ya' }, { char: 'ゆ', romaji: 'yu' }, { char: 'よ', romaji: 'yo' },
  { char: 'ら', romaji: 'ra' }, { char: 'り', romaji: 'ri' }, { char: 'る', romaji: 'ru' }, { char: 'れ', romaji: 're' }, { char: 'ろ', romaji: 'ro' },
  { char: 'わ', romaji: 'wa' }, { char: 'を', romaji: 'wo' }, { char: 'ん', romaji: 'n' },
];

const hiraganaDakuon = [
  { char: 'が', romaji: 'ga' }, { char: 'ぎ', romaji: 'gi' }, { char: 'ぐ', romaji: 'gu' }, { char: 'げ', romaji: 'ge' }, { char: 'ご', romaji: 'go' },
  { char: 'ざ', romaji: 'za' }, { char: 'じ', romaji: 'ji' }, { char: 'ず', romaji: 'zu' }, { char: 'ぜ', romaji: 'ze' }, { char: 'ぞ', romaji: 'zo' },
  { char: 'だ', romaji: 'da' }, { char: 'ぢ', romaji: 'di' }, { char: 'づ', romaji: 'du' }, { char: 'で', romaji: 'de' }, { char: 'ど', romaji: 'do' },
  { char: 'ば', romaji: 'ba' }, { char: 'び', romaji: 'bi' }, { char: 'ぶ', romaji: 'bu' }, { char: 'べ', romaji: 'be' }, { char: 'ぼ', romaji: 'bo' },
  { char: 'ぱ', romaji: 'pa' }, { char: 'ぴ', romaji: 'pi' }, { char: 'ぷ', romaji: 'pu' }, { char: 'ぺ', romaji: 'pe' }, { char: 'ぽ', romaji: 'po' },
];

const hiraganaCombo = [
  { char: 'きゃ', romaji: 'kya' }, { char: 'きゅ', romaji: 'kyu' }, { char: 'きょ', romaji: 'kyo' },
  { char: 'しゃ', romaji: 'sha' }, { char: 'しゅ', romaji: 'shu' }, { char: 'しょ', romaji: 'sho' },
  { char: 'ちゃ', romaji: 'cha' }, { char: 'ちゅ', romaji: 'chu' }, { char: 'ちょ', romaji: 'cho' },
  { char: 'にゃ', romaji: 'nya' }, { char: 'にゅ', romaji: 'nyu' }, { char: 'にょ', romaji: 'nyo' },
  { char: 'ひゃ', romaji: 'hya' }, { char: 'ひゅ', romaji: 'hyu' }, { char: 'ひょ', romaji: 'hyo' },
  { char: 'みゃ', romaji: 'mya' }, { char: 'みゅ', romaji: 'myu' }, { char: 'みょ', romaji: 'myo' },
  { char: 'りゃ', romaji: 'rya' }, { char: 'りゅ', romaji: 'ryu' }, { char: 'りょ', romaji: 'ryo' },
];

const hiraganaSmallTsu = [
  { char: 'っ + た → った', romaji: 'tta' },
  { char: 'っ + か → っか', romaji: 'kka' },
  { char: 'っ + さ → っさ', romaji: 'ssa' },
  { char: 'っ + ぱ → っぱ', romaji: 'ppa' },
];

const hiraganaLongVowels = [
  { char: 'ああ / あー', romaji: 'aa' }, { char: 'いい / いー', romaji: 'ii' }, { char: 'うう / うー', romaji: 'uu' }, { char: 'ええ / えー', romaji: 'ee' }, { char: 'おお / おー', romaji: 'oo' },
];

const hiraganaSections = [
  { title: 'Basic Characters', items: hiraganaBasic },
  { title: 'Dakuon & Handakuon', items: hiraganaDakuon },
  { title: 'Combo (Youon)', items: hiraganaCombo },
  { title: 'Small っ (Sokuon)', items: hiraganaSmallTsu },
  { title: 'Long Vowels', items: hiraganaLongVowels },
];

// -------------------------------------------------------------
// Katakana Syllabary Data
// -------------------------------------------------------------
const katakanaBasic = [
  { char: 'ア', romaji: 'a' }, { char: 'イ', romaji: 'i' }, { char: 'ウ', romaji: 'u' }, { char: 'エ', romaji: 'e' }, { char: 'オ', romaji: 'o' },
  { char: 'カ', romaji: 'ka' }, { char: 'キ', romaji: 'ki' }, { char: 'ク', romaji: 'ku' }, { char: 'ケ', romaji: 'ke' }, { char: 'コ', romaji: 'ko' },
  { char: 'サ', romaji: 'sa' }, { char: 'シ', romaji: 'shi' }, { char: 'ス', romaji: 'su' }, { char: 'セ', romaji: 'se' }, { char: 'ソ', romaji: 'so' },
  { char: 'タ', romaji: 'ta' }, { char: 'チ', romaji: 'chi' }, { char: 'ツ', romaji: 'tsu' }, { char: 'テ', romaji: 'te' }, { char: 'ト', romaji: 'to' },
  { char: 'ナ', romaji: 'na' }, { char: 'ニ', romaji: 'ni' }, { char: 'ヌ', romaji: 'nu' }, { char: 'ネ', romaji: 'ne' }, { char: 'ノ', romaji: 'no' },
  { char: 'ハ', romaji: 'ha' }, { char: 'ヒ', romaji: 'hi' }, { char: 'フ', romaji: 'fu' }, { char: 'ヘ', romaji: 'he' }, { char: 'ホ', romaji: 'ho' },
  { char: 'マ', romaji: 'ma' }, { char: 'ミ', romaji: 'mi' }, { char: 'ム', romaji: 'mu' }, { char: 'メ', romaji: 'me' }, { char: 'モ', romaji: 'mo' },
  { char: 'ヤ', romaji: 'ya' }, { char: 'ユ', romaji: 'yu' }, { char: 'ヨ', romaji: 'yo' },
  { char: 'ラ', romaji: 'ra' }, { char: 'リ', romaji: 'ri' }, { char: 'ル', romaji: 'ru' }, { char: 'レ', romaji: 're' }, { char: 'ロ', romaji: 'ro' },
  { char: 'ワ', romaji: 'wa' }, { char: 'ヲ', romaji: 'wo' }, { char: 'ン', romaji: 'n' },
];

const katakanaDakuon = [
  { char: 'ガ', romaji: 'ga' }, { char: 'ギ', romaji: 'gi' }, { char: 'グ', romaji: 'gu' }, { char: 'ゲ', romaji: 'ge' }, { char: 'ゴ', romaji: 'go' },
  { char: 'ザ', romaji: 'za' }, { char: 'ジ', romaji: 'ji' }, { char: 'ズ', romaji: 'zu' }, { char: 'ゼ', romaji: 'ze' }, { char: 'ゾ', romaji: 'zo' },
  { char: 'ダ', romaji: 'da' }, { char: 'ヂ', romaji: 'di' }, { char: 'ヅ', romaji: 'du' }, { char: 'デ', romaji: 'de' }, { char: 'ド', romaji: 'do' },
  { char: 'バ', romaji: 'ba' }, { char: 'ビ', romaji: 'bi' }, { char: 'ブ', romaji: 'bu' }, { char: 'ベ', romaji: 'be' }, { char: 'ボ', romaji: 'bo' },
  { char: 'パ', romaji: 'pa' }, { char: 'ピ', romaji: 'pi' }, { char: 'プ', romaji: 'pu' }, { char: 'ペ', romaji: 'pe' }, { char: 'ポ', romaji: 'po' },
];

const katakanaCombo = [
  { char: 'キャ', romaji: 'kya' }, { char: 'キュ', romaji: 'kyu' }, { char: 'キョ', romaji: 'kyo' },
  { char: 'シャ', romaji: 'sha' }, { char: 'シュ', romaji: 'shu' }, { char: 'ショ', romaji: 'sho' },
  { char: 'チャ', romaji: 'cha' }, { char: 'チュ', romaji: 'chu' }, { char: 'チョ', romaji: 'cho' },
  { char: 'ニャ', romaji: 'nya' }, { char: 'ニュ', romaji: 'nyu' }, { char: 'ニョ', romaji: 'nyo' },
  { char: 'ヒャ', romaji: 'hya' }, { char: 'ヒュ', romaji: 'hyu' }, { char: 'ヒョ', romaji: 'hyo' },
  { char: 'ミャ', romaji: 'mya' }, { char: 'ミュ', romaji: 'myu' }, { char: 'ミョ', romaji: 'myo' },
  { char: 'リャ', romaji: 'rya' }, { char: 'リュ', romaji: 'ryu' }, { char: 'リョ', romaji: 'ryo' },
];

const katakanaSmallTsu = [
  { char: 'ッ + タ → ッタ', romaji: 'tta' },
  { char: 'ッ + カ → ッカ', romaji: 'kka' },
  { char: 'ッ + サ → ッサ', romaji: 'ssa' },
  { char: 'ッ + パ → ッパ', romaji: 'ppa' },
];

const katakanaLongVowels = [
  { char: 'アー', romaji: 'aa' }, { char: 'イー', romaji: 'ii' }, { char: 'ウー', romaji: 'uu' }, { char: 'エー', romaji: 'ee' }, { char: 'オー', romaji: 'oo' },
];

const katakanaSections = [
  { title: 'Basic Characters', items: katakanaBasic },
  { title: 'Dakuon & Handakuon', items: katakanaDakuon },
  { title: 'Combo (Youon)', items: katakanaCombo },
  { title: 'Small ッ (Sokuon)', items: katakanaSmallTsu },
  { title: 'Long Vowels', items: katakanaLongVowels },
];

const KANJI_LEVELS = [
  { id: 'All', label: 'All Levels' },
  { id: 'N5', label: 'JLPT N5' },
  { id: 'N4', label: 'JLPT N4' },
];

export default function CharacterScriptsPage({ defaultTab = 'hiragana' }) {
  const location = useLocation();
  const navigate = useNavigate();

  // Resolve current tab from URL or props
  const initialTab = useMemo(() => {
    if (location.pathname.includes('/katakana')) return 'katakana';
    if (location.pathname.includes('/kanji')) return 'kanji';
    if (location.pathname.includes('/hiragana')) return 'hiragana';
    const params = new URLSearchParams(location.search);
    const tabParam = params.get('tab');
    if (tabParam && ['hiragana', 'katakana', 'kanji'].includes(tabParam)) {
      return tabParam;
    }
    return defaultTab;
  }, [location.pathname, location.search, defaultTab]);

  const [activeTab, setActiveTab] = useState(initialTab);

  // Synchronize when route URL changes
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    navigate(`/learn/${tab}`, { replace: true });
  };

  // -------------------------------------------------------------
  // Progression & Kanji States
  // -------------------------------------------------------------
  const [progVer, setProgVer] = useState(0);
  const progData = useMemo(() => getStoredProgression(), [progVer]);

  useEffect(() => {
    const onProgUpdate = () => setProgVer((v) => v + 1);
    window.addEventListener('progressionUpdated', onProgUpdate);
    window.addEventListener('hirakanjee_global_reset', onProgUpdate);
    return () => {
      window.removeEventListener('progressionUpdated', onProgUpdate);
      window.removeEventListener('hirakanjee_global_reset', onProgUpdate);
    };
  }, []);

  const isN5Unlocked = useMemo(() => isKanjiUnlocked('N5', progData), [progData]);
  const isN4Unlocked = useMemo(() => isKanjiUnlocked('N4', progData), [progData]);

  const [selectedLevel, setSelectedLevel] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showReadings, setShowReadings] = useState(true);

  const availableCategories = useMemo(() => KANJI_AREAS, []);

  const filteredKanji = useMemo(() => {
    return kanjiAllData.filter((k) => {
      if (selectedLevel !== 'All' && k.level !== selectedLevel) return false;
      if (selectedCategory !== 'All' && k.category !== selectedCategory) return false;

      const query = searchQuery.trim().toLowerCase();
      if (!query) return true;

      const matchChar = k.char.includes(query);
      const matchMeaning = k.meaning?.toLowerCase().includes(query);
      const matchOnyomi = k.onyomi?.toLowerCase().includes(query);
      const matchKunyomi = k.kunyomi?.toLowerCase().includes(query);
      const matchCategory = k.category?.toLowerCase().includes(query);
      const matchExample = k.examples?.some(
        (ex) =>
          ex.word?.includes(query) ||
          ex.reading?.includes(query) ||
          ex.meaning?.toLowerCase().includes(query)
      );

      return matchChar || matchMeaning || matchOnyomi || matchKunyomi || matchCategory || matchExample;
    });
  }, [selectedLevel, selectedCategory, searchQuery]);

  const kanjiStats = useMemo(() => {
    const n5Count = kanjiAllData.filter((k) => k.level === 'N5').length;
    const n4Count = kanjiAllData.filter((k) => k.level === 'N4').length;
    return { n5Count, n4Count, total: kanjiAllData.length };
  }, []);

  const handleAudio = (e, kanji) => {
    e.stopPropagation();
    e.preventDefault();
    speakJapanese(kanji.kunyomi?.split(',')[0]?.trim() || kanji.char);
  };

  const [showFlashcards, setShowFlashcards] = useState(false);

  const activeFlashcardList = useMemo(() => {
    if (activeTab === 'hiragana') {
      return [...hiraganaBasic, ...hiraganaDakuon];
    }
    if (activeTab === 'katakana') {
      return [...katakanaBasic, ...katakanaDakuon];
    }
    if (activeTab === 'kanji') {
      return kanjiAllData
        .filter((k) => {
          if (k.level === 'N5') return isN5Unlocked;
          if (k.level === 'N4') return isN4Unlocked;
          return true;
        })
        .map((k) => ({
          char: k.char,
          romaji: k.meaning || k.onyomi,
          meaning: k.meaning,
        }));
    }
    return hiraganaBasic;
  }, [activeTab, isN5Unlocked, isN4Unlocked]);

  return (
    <div className="page-content character-scripts-page">
      {/* Top Header Row */}
      <div className="character-scripts-header">
        <div className="character-scripts-title-row">
          <Link to="/learn" className="back-link" aria-label="Return to Learn">
            <AiOutlineArrowLeft className="back-icon" />
          </Link>
          <h1>
            {activeTab === 'hiragana' && 'Hiragana Syllabary'}
            {activeTab === 'katakana' && 'Katakana Syllabary'}
            {activeTab === 'kanji' && 'Kanji Characters'}
          </h1>
        </div>
        <p className="character-scripts-subtitle">
          {activeTab === 'hiragana' &&
            'Master the fundamental Japanese phonetic script used for native words and grammatical markers.'}
          {activeTab === 'katakana' &&
            'Master the phonetic script used for foreign loanwords, technical terms, and onomatopoeia.'}
          {activeTab === 'kanji' &&
            'Master essential JLPT N5 and N4 Kanji categorized by area with readings, stroke counts, and handwriting drills.'}
        </p>

        {/* Top Tab & Action Row */}
        <div className="script-header-actions">
          <div className="script-tabs-container">
            <button
              type="button"
              className={`script-tab-btn ${activeTab === 'hiragana' ? 'active' : ''}`}
              onClick={() => handleTabChange('hiragana')}
            >
              <span>Hiragana</span>
              <span className="script-tab-count">71</span>
            </button>
            <button
              type="button"
              className={`script-tab-btn ${activeTab === 'katakana' ? 'active' : ''}`}
              onClick={() => handleTabChange('katakana')}
            >
              <span>Katakana</span>
              <span className="script-tab-count">71</span>
            </button>
            <button
              type="button"
              className={`script-tab-btn ${activeTab === 'kanji' ? 'active' : ''}`}
              onClick={() => handleTabChange('kanji')}
            >
              <span>Kanji</span>
              <span className="script-tab-count">{kanjiStats.total}</span>
            </button>
          </div>

          <button
            type="button"
            className="flashcard-blitz-btn"
            onClick={() => setShowFlashcards(true)}
            title="Launch fast timed flashcard sprint challenge"
          >
            <AiOutlineThunderbolt size={18} />
            <span>Timed Flashcard Sprint</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Hiragana View */}
      {activeTab === 'hiragana' && (
        <div className="script-tab-content">
          <ScriptGrid sections={hiraganaSections} scriptName="hiragana" />
        </div>
      )}

      {/* Tab 2: Katakana View */}
      {activeTab === 'katakana' && (
        <div className="script-tab-content">
          <ScriptGrid sections={katakanaSections} scriptName="katakana" />
        </div>
      )}

      {/* Tab 3: Kanji View */}
      {activeTab === 'kanji' && (
        <div className="script-tab-content">
          {/* Kanji Meta Info Bar */}
          <div className="kanji-header" style={{ marginBottom: '1rem', marginTop: 0 }}>
            <div className="kanji-stats-badge">
              <span className="stat-pill stat-pill-total">
                {filteredKanji.length} of {kanjiStats.total} Characters
              </span>
              <span
                className={`stat-pill ${isN5Unlocked ? 'stat-pill-unlocked' : 'stat-pill-locked'}`}
              >
                {isN5Unlocked ? (
                  <>
                    <AiOutlineCheck size={12} style={{ marginRight: '4px' }} /> N5 Unlocked
                  </>
                ) : (
                  <>
                    <AiOutlineLock size={12} style={{ marginRight: '4px' }} /> N5 Locked
                  </>
                )}
              </span>
              <span
                className={`stat-pill ${isN4Unlocked ? 'stat-pill-unlocked' : 'stat-pill-locked'}`}
              >
                {isN4Unlocked ? (
                  <>
                    <AiOutlineCheck size={12} style={{ marginRight: '4px' }} /> N4 Unlocked
                  </>
                ) : (
                  <>
                    <AiOutlineLock size={12} style={{ marginRight: '4px' }} /> N4 Locked
                  </>
                )}
              </span>
            </div>
          </div>

          {/* Level Filter Bar */}
          <div className="kanji-level-tabs">
            {KANJI_LEVELS.map((lvl) => {
              const count =
                lvl.id === 'All'
                  ? kanjiStats.total
                  : lvl.id === 'N5'
                    ? kanjiStats.n5Count
                    : kanjiStats.n4Count;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  className={`level-tab-btn ${selectedLevel === lvl.id ? 'active' : ''}`}
                  onClick={() => setSelectedLevel(lvl.id)}
                >
                  <span>{lvl.label}</span>
                  <span className="level-count-pill">{count}</span>
                </button>
              );
            })}
          </div>

          {/* Controls: Search, Toggle Readings, and Area Categories */}
          <div className="kanji-controls">
            <div className="kanji-search-bar">
              <div className="search-input-wrapper">
                <AiOutlineSearch className="search-icon-inline" />
                <input
                  type="text"
                  className="kanji-search-input"
                  placeholder="Search by Kanji, English meaning, reading, or area..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <button
                type="button"
                className={`kanji-toggle-btn ${showReadings ? 'active' : ''}`}
                onClick={() => setShowReadings(!showReadings)}
                title="Toggle readings visibility for flashcard practice"
              >
                {showReadings ? <AiOutlineEye size={16} /> : <AiOutlineEyeInvisible size={16} />}
                <span>{showReadings ? 'Hide Readings' : 'Show Readings'}</span>
              </button>
            </div>

            {/* Semantic Area Categories */}
            <div className="kanji-categories-wrapper">
              <span className="categories-label">Area:</span>
              <div className="kanji-categories">
                {availableCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`category-tab ${selectedCategory === cat ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Kanji Grid or Empty State */}
          {filteredKanji.length === 0 ? (
            <div className="empty-state">
              <p>No kanji found matching "{searchQuery}".</p>
              <button
                type="button"
                className="btn-secondary-sm"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setSelectedLevel('All');
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="kanji-grid">
              {filteredKanji.map((kanji) => {
                const isLocked =
                  (kanji.level === 'N5' && !isN5Unlocked) ||
                  (kanji.level === 'N4' && !isN4Unlocked);

                return (
                  <div key={kanji.char} className={`kanji-card ${isLocked ? 'is-locked' : ''}`}>
                    <div className="kanji-card-top">
                      <span className={`level-pill-badge level-${kanji.level.toLowerCase()}`}>
                        {kanji.level}
                      </span>
                      <span className="stroke-badge">{kanji.strokes} strokes</span>
                      <button
                        type="button"
                        className="audio-btn"
                        onClick={(e) => handleAudio(e, kanji)}
                        title={`Pronounce ${kanji.char}`}
                        aria-label={`Pronounce ${kanji.char}`}
                      >
                        <AiOutlineSound size={16} />
                      </button>
                    </div>

                    <div className="kanji-character">{kanji.char}</div>
                    <div className="kanji-meaning">{kanji.meaning}</div>
                    <div className="kanji-area-tag">{kanji.category}</div>

                    {showReadings && (
                      <div className="kanji-readings">
                        <div className="reading-row">
                          <span className="reading-label">音:</span>
                          <span className="reading-val">{kanji.onyomi || '—'}</span>
                        </div>
                        <div className="reading-row">
                          <span className="reading-label">訓:</span>
                          <span className="reading-val">{kanji.kunyomi || '—'}</span>
                        </div>
                      </div>
                    )}

                    {isLocked ? (
                      <button
                        type="button"
                        className="kanji-practice-btn is-locked"
                        title={`Locked. Unlock the ${kanji.level} Kanji lesson on the Learn page to practice.`}
                        disabled
                      >
                        <AiOutlineLock size={14} /> Locked
                      </button>
                    ) : (
                      <Link
                        to={`/learn/practice/kanji/${encodeURIComponent(kanji.char)}`}
                        className="kanji-practice-btn"
                      >
                        Practice Writing
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Timed Flashcard Modal */}
      <TimedFlashcardModal
        isOpen={showFlashcards}
        onClose={() => setShowFlashcards(false)}
        characterList={activeFlashcardList}
        scriptName={activeTab}
      />
    </div>
  );
}
