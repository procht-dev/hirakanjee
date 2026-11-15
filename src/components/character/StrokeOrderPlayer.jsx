import React, { useState, useEffect, useMemo } from 'react';
import {
  AiOutlinePlayCircle,
  AiOutlinePauseCircle,
  AiOutlineReload,
  AiOutlineStepBackward,
  AiOutlineStepForward,
} from 'react-icons/ai';
import { hiraganaStrokeData } from '../../data/hiraganaStrokeData';
import { katakanaStrokeData } from '../../data/katakanaStrokeData';
import './StrokeOrderPlayer.css';

/**
 * Looks up KanjiVG stroke path data for any Hiragana or Katakana character.
 * Supports base gojuon, dakuten/handakuten, and small yoon characters.
 */
export function getStrokeDataForChar(char) {
  if (!char) return null;
  if (hiraganaStrokeData[char]) return hiraganaStrokeData[char];
  if (katakanaStrokeData[char]) return katakanaStrokeData[char];

  // Fallback decomposition for dakuten (\u3099) or handakuten (\u309A)
  const nfd = char.normalize('NFD');
  if (nfd.length > 1) {
    const baseChar = nfd[0];
    const mark = nfd[1];
    const baseData = hiraganaStrokeData[baseChar] || katakanaStrokeData[baseChar];
    if (baseData) {
      const extraStrokes =
        mark === '\u3099'
          ? ['M78,16c2.5,2.5,5.5,6.2,6.8,9.5', 'M86,12c2.5,2.5,5.5,6.2,6.8,9.5']
          : ['M83,14a5.5,5.5 0 1,0 0.1,0z'];
      const extraNums = extraStrokes.map((_, idx) => ({
        num: baseData.strokes.length + idx + 1,
        x: 75 + idx * 8,
        y: 13 - idx * 3,
      }));
      return {
        strokes: [...baseData.strokes, ...extraStrokes],
        numbers: [...baseData.numbers, ...extraNums],
      };
    }
  }
  return null;
}

function extractStartPoint(d) {
  if (!d) return null;
  const m = d.match(/M\s*([0-9.-]+)[,\s]+([0-9.-]+)/i);
  if (!m) return null;
  return { x: parseFloat(m[1]), y: parseFloat(m[2]) };
}

export default function StrokeOrderPlayer({
  char = 'あ',
  size = 200,
  autoPlay = true,
  showControls = true,
  compact = false,
}) {
  // Support multi-character strings (e.g., combo kana like きゃ or キャ)
  const charArray = useMemo(() => Array.from(char || 'あ'), [char]);
  const [selectedCharIdx, setSelectedCharIdx] = useState(0);

  useEffect(() => {
    setSelectedCharIdx(0);
  }, [char]);

  const activeSingleChar = charArray[selectedCharIdx] || charArray[0] || 'あ';
  const strokeData = useMemo(() => getStrokeDataForChar(activeSingleChar), [activeSingleChar]);

  const totalStrokes = strokeData?.strokes?.length || 0;
  const [currentStroke, setCurrentStroke] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [speed, setSpeed] = useState(1); // 0.5, 1, 1.5
  const [showNumbers, setShowNumbers] = useState(true);
  const [animKey, setAnimKey] = useState(0);

  const strokeDurationMs = Math.round(680 / speed);

  // Reset animation state when character changes
  useEffect(() => {
    setCurrentStroke(0);
    setIsPlaying(autoPlay);
    setAnimKey((k) => k + 1);
  }, [activeSingleChar, autoPlay]);

  // Step through strokes automatically while playing
  useEffect(() => {
    if (!isPlaying || totalStrokes === 0) return undefined;

    if (currentStroke >= totalStrokes) {
      setIsPlaying(false);
      return undefined;
    }

    const timer = setTimeout(() => {
      if (currentStroke + 1 < totalStrokes) {
        setCurrentStroke((prev) => prev + 1);
      } else {
        setCurrentStroke(totalStrokes);
        setIsPlaying(false);
      }
    }, strokeDurationMs + 140);

    return () => clearTimeout(timer);
  }, [isPlaying, currentStroke, totalStrokes, strokeDurationMs]);

  const handlePlayPause = () => {
    if (currentStroke >= totalStrokes) {
      setCurrentStroke(0);
      setAnimKey((k) => k + 1);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  const handleReplay = () => {
    setCurrentStroke(0);
    setAnimKey((k) => k + 1);
    setIsPlaying(true);
  };

  const handleStepPrev = () => {
    setIsPlaying(false);
    setCurrentStroke((prev) => Math.max(0, prev - 1));
    setAnimKey((k) => k + 1);
  };

  const handleStepNext = () => {
    setIsPlaying(false);
    setCurrentStroke((prev) => Math.min(totalStrokes, prev + 1));
    setAnimKey((k) => k + 1);
  };

  if (!strokeData || totalStrokes === 0) {
    return (
      <div className={`stroke-player-card ${compact ? 'compact' : ''}`}>
        <div
          className="stroke-svg-frame"
          style={{ width: size, height: size, fontSize: size * 0.55, fontWeight: 700 }}
        >
          {activeSingleChar}
        </div>
      </div>
    );
  }

  const activeStartPt =
    currentStroke < totalStrokes ? extractStartPoint(strokeData.strokes[currentStroke]) : null;

  return (
    <div className={`stroke-player-card ${compact ? 'compact' : ''}`}>
      <div className="stroke-player-header">
        <span className="stroke-player-badge">
          {currentStroke >= totalStrokes
            ? `${totalStrokes} / ${totalStrokes} Strokes`
            : `Stroke ${currentStroke + 1} of ${totalStrokes}`}
        </span>

        {charArray.length > 1 && (
          <div className="stroke-char-tabs">
            {charArray.map((c, idx) => (
              <button
                key={`${c}-${idx}`}
                type="button"
                className={`stroke-char-tab ${selectedCharIdx === idx ? 'active' : ''}`}
                onClick={() => setSelectedCharIdx(idx)}
              >
                {c}
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          className={`stroke-num-toggle ${showNumbers ? 'active' : ''}`}
          onClick={() => setShowNumbers((v) => !v)}
          title="Toggle stroke order numbers"
        >
          # Order
        </button>
      </div>

      <div
        className="stroke-svg-frame"
        style={{
          width: size,
          height: size,
          '--stroke-duration': `${strokeDurationMs}ms`,
        }}
      >
        <svg viewBox="0 0 109 109" className="stroke-svg-canvas">
          {/* Calligraphy quadrant grid */}
          <rect x="1" y="1" width="107" height="107" rx="6" className="stroke-grid-border" />
          <line x1="54.5" y1="0" x2="54.5" y2="109" className="stroke-grid-line" />
          <line x1="0" y1="54.5" x2="109" y2="54.5" className="stroke-grid-line" />

          {/* Ghost strokes for full character silhouette */}
          <g className="stroke-ghost-layer">
            {strokeData.strokes.map((d, idx) => (
              <path key={`ghost-${idx}`} d={d} className="stroke-path-ghost" />
            ))}
          </g>

          {/* Completed strokes */}
          <g className="stroke-done-layer">
            {strokeData.strokes.slice(0, currentStroke).map((d, idx) => (
              <path key={`done-${idx}`} d={d} className="stroke-path-done" />
            ))}
          </g>

          {/* Currently animating stroke */}
          {currentStroke < totalStrokes && (
            <path
              key={`active-${activeSingleChar}-${currentStroke}-${animKey}`}
              d={strokeData.strokes[currentStroke]}
              className="stroke-path-active"
            />
          )}

          {/* Brush start dot on current stroke */}
          {activeStartPt && (
            <circle
              cx={activeStartPt.x}
              cy={activeStartPt.y}
              r="3.2"
              className="stroke-start-dot"
            />
          )}

          {/* Stroke order numbers */}
          {showNumbers &&
            strokeData.numbers?.map((n, idx) => (
              <text
                key={`num-${idx}`}
                x={n.x}
                y={n.y}
                className={`stroke-order-number ${idx === currentStroke ? 'active' : ''}`}
              >
                {n.num}
              </text>
            ))}
        </svg>
      </div>

      {showControls && (
        <div className="stroke-controls-bar">
          <div className="stroke-transport-btns">
            <button
              type="button"
              className="stroke-ctrl-btn primary-play"
              onClick={handlePlayPause}
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <AiOutlinePauseCircle size={18} /> : <AiOutlinePlayCircle size={18} />}
            </button>
            <button
              type="button"
              className="stroke-ctrl-btn"
              onClick={handleStepPrev}
              disabled={currentStroke <= 0 && !isPlaying}
              title="Previous stroke"
            >
              <AiOutlineStepBackward size={15} />
            </button>
            <button
              type="button"
              className="stroke-ctrl-btn"
              onClick={handleStepNext}
              disabled={currentStroke >= totalStrokes}
              title="Next stroke"
            >
              <AiOutlineStepForward size={15} />
            </button>
            <button
              type="button"
              className="stroke-ctrl-btn"
              onClick={handleReplay}
              title="Replay stroke order"
            >
              <AiOutlineReload size={15} />
            </button>
          </div>

          <div className="stroke-speed-group">
            {[0.5, 1, 1.5].map((s) => (
              <button
                key={s}
                type="button"
                className={`stroke-speed-btn ${speed === s ? 'active' : ''}`}
                onClick={() => setSpeed(s)}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

