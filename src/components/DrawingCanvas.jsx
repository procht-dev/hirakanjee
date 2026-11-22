import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  AiOutlineUndo,
  AiOutlineRedo,
  AiOutlineClear,
  AiOutlineCheck,
  AiOutlineSound,
} from 'react-icons/ai';
import { BsEraser, BsPencil, BsGrid3X3 } from 'react-icons/bs';
import { speakJapanese } from '../utils/audio';
import { sfx } from '../utils/sfx';
import { getStrokeDataForChar } from './character/StrokeOrderPlayer';
import { AiOutlinePlayCircle } from 'react-icons/ai';
import './DrawingCanvas.css';

export default function DrawingCanvas({
  targetChar,
  overlayChar = null,
  expectedStrokes = null,
  script = 'hiragana',
  onGradeComplete = null,
  autoRecordSRS = true,
  disabled = false,
}) {
  const canvasRef = useRef(null);
  const currentStrokeRef = useRef(null);
  const animIntervalRef = useRef(null);
  const animTimeoutRef = useRef(null);
  const isMountedRef = useRef(true);
  const gradeSeqRef = useRef(0);
  const [strokes, setStrokes] = useState([]);
  const [redoList, setRedoList] = useState([]);
  const [penSize, setPenSize] = useState(14);
  const [isEraser, setIsEraser] = useState(false);
  const [gridMode, setGridMode] = useState('rice'); // 'rice' | 'cross' | 'none'
  const [isGrading, setIsGrading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [isAnimatingOrder, setIsAnimatingOrder] = useState(false);
  const [activeAnimatingStroke, setActiveAnimatingStroke] = useState(-1);

  const strokeGuide = overlayChar ? getStrokeDataForChar(overlayChar) : null;

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      gradeSeqRef.current += 1;
      if (animIntervalRef.current) clearInterval(animIntervalRef.current);
      if (animTimeoutRef.current) clearTimeout(animTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    gradeSeqRef.current += 1;
  }, [targetChar, script]);

  const handlePlayStrokeOrder = useCallback(() => {
    if (!strokeGuide || !strokeGuide.strokes || isAnimatingOrder) return;
    if (animIntervalRef.current) clearInterval(animIntervalRef.current);
    if (animTimeoutRef.current) clearTimeout(animTimeoutRef.current);

    setIsAnimatingOrder(true);
    setActiveAnimatingStroke(0);

    const strokeCount = strokeGuide.strokes.length;
    let currentIdx = 0;

    animIntervalRef.current = setInterval(() => {
      currentIdx++;
      if (currentIdx < strokeCount) {
        setActiveAnimatingStroke(currentIdx);
      } else {
        clearInterval(animIntervalRef.current);
        animIntervalRef.current = null;
        animTimeoutRef.current = setTimeout(() => {
          setIsAnimatingOrder(false);
          setActiveAnimatingStroke(-1);
          animTimeoutRef.current = null;
        }, 800);
      }
    }, 950);
  }, [strokeGuide, isAnimatingOrder]);

  // Redraw all strokes onto the canvas
  const redrawCanvas = useCallback((strokeList, inProgressStroke = null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Fill pristine white background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawList = inProgressStroke ? [...strokeList, inProgressStroke] : strokeList;

    for (const s of drawList) {
      if (!s.points || s.points.length === 0) continue;
      ctx.beginPath();
      ctx.lineWidth = s.isEraser ? s.width * 1.8 : s.width;
      ctx.strokeStyle = s.isEraser ? '#ffffff' : '#111827';

      if (s.points.length === 1) {
        ctx.arc(s.points[0].x, s.points[0].y, ctx.lineWidth / 2, 0, Math.PI * 2);
        ctx.fillStyle = ctx.strokeStyle;
        ctx.fill();
      } else {
        ctx.moveTo(s.points[0].x, s.points[0].y);
        for (let i = 1; i < s.points.length; i++) {
          ctx.lineTo(s.points[i].x, s.points[i].y);
        }
        ctx.stroke();
      }
    }
  }, []);

  // Initialize canvas size and crisp resolution
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 320;
    canvas.height = 320;
    redrawCanvas(strokes);
  }, []);

  const handleUndo = useCallback(() => {
    if (strokes.length === 0) return;
    const last = strokes[strokes.length - 1];
    const newStrokes = strokes.slice(0, -1);
    setStrokes(newStrokes);
    setRedoList((prev) => [last, ...prev]);
    redrawCanvas(newStrokes);
  }, [strokes, redrawCanvas]);

  const handleRedo = useCallback(() => {
    if (redoList.length === 0) return;
    const [first, ...rest] = redoList;
    const newStrokes = [...strokes, first];
    setStrokes(newStrokes);
    setRedoList(rest);
    redrawCanvas(newStrokes);
  }, [strokes, redoList, redrawCanvas]);

  // Keyboard shortcuts (Ctrl+Z, Ctrl+Y) with proper cleanup & dependencies
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.shiftKey && e.key === 'Z'))) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  const getCanvasCoords = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const startDrawing = (e) => {
    if (disabled || isGrading) return;
    e.preventDefault();
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch (_) {}
    const pt = getCanvasCoords(e);
    const newStroke = {
      points: [pt],
      width: penSize,
      isEraser: isEraser,
    };
    currentStrokeRef.current = newStroke;
    setRedoList([]);

    // Direct initial dot rendering on canvas without component re-render
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.lineWidth = newStroke.isEraser ? newStroke.width * 1.8 : newStroke.width;
      ctx.strokeStyle = newStroke.isEraser ? '#ffffff' : '#111827';
      ctx.arc(pt.x, pt.y, ctx.lineWidth / 2, 0, Math.PI * 2);
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fill();
    }
  };

  const draw = (e) => {
    e.preventDefault();
    const current = currentStrokeRef.current;
    if (!current) return;
    const pt = getCanvasCoords(e);
    const prevPt = current.points[current.points.length - 1];
    current.points.push(pt);

    // Direct hardware-accelerated segment rendering: 0ms latency, zero re-renders while dragging
    const canvas = canvasRef.current;
    if (canvas && prevPt) {
      const ctx = canvas.getContext('2d');
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.lineWidth = current.isEraser ? current.width * 1.8 : current.width;
      ctx.strokeStyle = current.isEraser ? '#ffffff' : '#111827';
      ctx.moveTo(prevPt.x, prevPt.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    }
  };

  const stopDrawing = (e) => {
    try {
      if (e?.currentTarget?.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch (_) {}
    const current = currentStrokeRef.current;
    if (!current) return;
    currentStrokeRef.current = null;
    const finalStrokes = [...strokes, current];
    setStrokes(finalStrokes);
    redrawCanvas(finalStrokes);
  };

  const handleClear = () => {
    if (disabled || isGrading) return;
    setStrokes([]);
    setRedoList([]);
    currentStrokeRef.current = null;
    setFeedback(null);
    redrawCanvas([]);
  };

  const handleGrade = async () => {
    const canvas = canvasRef.current;
    if (!canvas || strokes.length === 0 || isGrading || disabled) return;

    if (typeof window === 'undefined' || typeof window.ai?.gradeImage !== 'function') {
      setFeedback({
        error: 'Handwriting AI grader is unavailable in this environment. Launch the desktop backend to grade strokes.',
      });
      return;
    }

    const reqId = ++gradeSeqRef.current;
    setIsGrading(true);
    setFeedback(null);

    // Render clean image without guidelines or watermark
    redrawCanvas(strokes);
    const imageData = canvas.toDataURL('image/png');

    try {
      const result = await window.ai.gradeImage(imageData, targetChar, script);
      if (!isMountedRef.current || gradeSeqRef.current !== reqId) return;

      if (result?.error) {
        if (!onGradeComplete) {
          try { sfx?.playIncorrect?.(); } catch (_) {}
        }
        setFeedback({ error: result.error });
        return;
      }

      const score = typeof result?.quality?.percent === 'number' ? result.quality.percent : 0;
      const isCorrect = result?.identity?.is_correct ?? (score >= 70);

      let srsInfo = null;
      if (autoRecordSRS && window.db?.recordReview) {
        try {
          srsInfo = await window.db.recordReview(script, targetChar, score);
          if (!isMountedRef.current || gradeSeqRef.current !== reqId) return;
          try {
            const storageKey = `hirakanjee_${script}_mastery`;
            const current = JSON.parse(localStorage.getItem(storageKey) || '{}');
            current[targetChar] = {
              mastery: score,
              srsStage: srsInfo?.srsStage || 1,
              totalReviews: (current[targetChar]?.totalReviews || 0) + 1,
              correctReviews: (current[targetChar]?.correctReviews || 0) + (score >= 70 ? 1 : 0),
              learned: score >= 70,
              lastPracticedAt: new Date().toISOString(),
            };
            localStorage.setItem(storageKey, JSON.stringify(current));
          } catch (e) {}
        } catch (dbErr) {
          console.warn('Could not record SRS review:', dbErr);
        }
      }

      if (!isMountedRef.current || gradeSeqRef.current !== reqId) return;

      // Check stroke count discrepancy
      let strokeWarning = null;
      if (expectedStrokes && Math.abs(strokes.length - expectedStrokes) > 0) {
        strokeWarning = `Notice: Drawn in ${strokes.length} stroke${strokes.length > 1 ? 's' : ''}, but '${targetChar}' officially has ${expectedStrokes} stroke${expectedStrokes > 1 ? 's' : ''}. Check stroke order!`;
      }

      const fbData = {
        score,
        isCorrect,
        message: result?.message || (isCorrect ? 'Great stroke balance!' : 'Try to match stroke balance.'),
        predictedChar: result?.identity?.predicted_char,
        confidence: result?.identity?.confidence,
        strokeWarning,
        srsInfo,
      };

      setFeedback(fbData);

      if (onGradeComplete) {
        onGradeComplete(fbData);
      } else {
        if (isCorrect || score >= 70) {
          sfx.playCorrect();
        } else {
          sfx.playIncorrect();
        }
      }
    } catch (err) {
      if (!isMountedRef.current || gradeSeqRef.current !== reqId) return;
      if (!onGradeComplete) {
        try { sfx?.playIncorrect?.(); } catch (_) {}
      }
      setFeedback({ error: err?.message || 'AI recognition encountered an issue.' });
    } finally {
      if (isMountedRef.current && gradeSeqRef.current === reqId) {
        setIsGrading(false);
      }
    }
  };

  const cycleGrid = () => {
    if (gridMode === 'rice') setGridMode('cross');
    else if (gridMode === 'cross') setGridMode('none');
    else setGridMode('rice');
  };

  return (
    <div className="drawing-canvas-wrapper">
      <div className="canvas-toolbar">
        <div className="toolbar-group">
          <button
            type="button"
            className={`tool-btn ${!isEraser ? 'active' : ''}`}
            onClick={() => setIsEraser(false)}
            title="Pen tool"
            aria-label="Pen tool"
          >
            <BsPencil size={13} />
          </button>
          <button
            type="button"
            className={`tool-btn ${isEraser ? 'active' : ''}`}
            onClick={() => setIsEraser(true)}
            title="Eraser tool"
            aria-label="Eraser tool"
          >
            <BsEraser size={13} />
          </button>

          <button
            type="button"
            className={`tool-btn ${penSize === 8 ? 'active' : ''}`}
            onClick={() => setPenSize(8)}
            title="Fine brush"
            aria-label="Fine brush"
          >
            S
          </button>
          <button
            type="button"
            className={`tool-btn ${penSize === 14 ? 'active' : ''}`}
            onClick={() => setPenSize(14)}
            title="Medium brush"
            aria-label="Medium brush"
          >
            M
          </button>
          <button
            type="button"
            className={`tool-btn ${penSize === 20 ? 'active' : ''}`}
            onClick={() => setPenSize(20)}
            title="Thick brush"
            aria-label="Thick brush"
          >
            L
          </button>
        </div>

        <div className="toolbar-group">
          <button
            type="button"
            className="tool-btn"
            onClick={handleUndo}
            disabled={strokes.length === 0 || disabled || isGrading}
            title="Undo stroke (Ctrl+Z)"
            aria-label="Undo stroke"
          >
            <AiOutlineUndo size={14} />
          </button>
          <button
            type="button"
            className="tool-btn"
            onClick={handleRedo}
            disabled={redoList.length === 0 || disabled || isGrading}
            title="Redo stroke (Ctrl+Y)"
            aria-label="Redo stroke"
          >
            <AiOutlineRedo size={14} />
          </button>
          <button
            type="button"
            className="tool-btn"
            onClick={cycleGrid}
            title="Toggle Grid Guide"
            aria-label="Toggle Grid Guide"
          >
            <BsGrid3X3 size={13} />
          </button>
          <button
            type="button"
            className="tool-btn"
            onClick={() => speakJapanese(targetChar)}
            title={`Pronounce ${targetChar}`}
            aria-label={`Pronounce ${targetChar}`}
          >
            <AiOutlineSound size={14} />
          </button>
          {strokeGuide && (
            <button
              type="button"
              className={`tool-btn stroke-play-btn ${isAnimatingOrder ? 'active' : ''}`}
              onClick={handlePlayStrokeOrder}
              disabled={isAnimatingOrder}
              title="Play Stroke Order Animation"
            >
              <AiOutlinePlayCircle size={14} />
              <span>{isAnimatingOrder ? 'Playing...' : 'Stroke Order'}</span>
            </button>
          )}
        </div>

        {expectedStrokes && (
          <span
            className={`stroke-count-indicator ${
              strokes.length === 0
                ? ''
                : strokes.length === expectedStrokes
                ? 'match'
                : 'mismatch'
            }`}
            title="Strokes drawn vs target stroke count"
          >
            {strokes.length}/{expectedStrokes}
          </span>
        )}
      </div>

      <div className="canvas-container">
        {gridMode === 'rice' && (
          <div className="grid-overlay">
            <div className="grid-line-h" />
            <div className="grid-line-v" />
            <div className="grid-line-d1" />
            <div className="grid-line-d2" />
          </div>
        )}
        {gridMode === 'cross' && (
          <div className="grid-overlay">
            <div className="grid-line-h" />
            <div className="grid-line-v" />
          </div>
        )}

        {overlayChar && (
          strokeGuide ? (
            <svg
              className={`watermark-svg ${isAnimatingOrder ? 'is-animating' : ''}`}
              viewBox="0 0 109 109"
              aria-hidden="true"
            >
              <g className="guide-strokes-base">
                {strokeGuide.strokes.map((d, i) => (
                  <path
                    key={`base-${i}`}
                    d={d}
                    className={activeAnimatingStroke === i ? 'stroke-animating-active' : ''}
                  />
                ))}
              </g>
              <g className="guide-strokes-dash">
                {strokeGuide.strokes.map((d, i) => (
                  <path
                    key={`dash-${i}`}
                    d={d}
                    className={activeAnimatingStroke === i ? 'stroke-animating-active' : ''}
                  />
                ))}
              </g>
              <g className="guide-stroke-numbers">
                {strokeGuide.numbers.map((n, i) => (
                  <g
                    key={`num-${i}`}
                    transform={`translate(${n.x}, ${n.y})`}
                    className={activeAnimatingStroke === i ? 'stroke-num-active' : ''}
                  >
                    <circle cx="0" cy="0" r="3.8" className="stroke-num-circle" />
                    <text x="0" y="0.2" className="stroke-num-text" textAnchor="middle" dominantBaseline="central">
                      {n.num}
                    </text>
                  </g>
                ))}
              </g>
            </svg>
          ) : (
            <div className="watermark-char">{overlayChar}</div>
          )
        )}

        <canvas
          ref={canvasRef}
          className="main-canvas"
          onPointerDown={startDrawing}
          onPointerMove={draw}
          onPointerUp={stopDrawing}
          onPointerCancel={stopDrawing}
          onPointerLeave={stopDrawing}
        />
      </div>

      <div className="canvas-actions">
        <button
          type="button"
          className="action-btn clear-btn"
          onClick={handleClear}
          disabled={disabled || isGrading}
        >
          <AiOutlineClear size={16} />
          Clear
        </button>
        <button
          type="button"
          className="action-btn grade-btn"
          onClick={handleGrade}
          disabled={disabled || isGrading || strokes.length === 0}
        >
          <AiOutlineCheck size={16} />
          {isGrading ? 'Grading...' : 'Grade Writing'}
        </button>
      </div>

      {feedback && (
        <div
          className={`feedback-card ${
            feedback.error ? 'needs-work' : feedback.score >= 70 ? 'excellent' : 'needs-work'
          }`}
        >
          {feedback.error ? (
            <p className="feedback-msg" style={{ color: 'var(--danger-color, #dc2626)' }}>
              {feedback.error}
            </p>
          ) : (
            <>
              <div className="feedback-header">
                <span className={`feedback-score ${feedback.score < 70 ? 'low' : ''}`}>
                  {feedback.score.toFixed(1)}%
                </span>
                {feedback.srsInfo && (
                  <span className="feedback-srs">
                    SRS Stage {feedback.srsInfo.srsStage}/8
                  </span>
                )}
              </div>
              <p className="feedback-msg">{feedback.message}</p>
              {feedback.strokeWarning && (
                <div className="feedback-warning">{feedback.strokeWarning}</div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
