import React from 'react';
import {
  AiOutlineTrophy,
  AiOutlineThunderbolt,
  AiOutlineArrowRight,
  AiOutlineArrowLeft,
  AiOutlineReload,
  AiOutlineBook,
} from 'react-icons/ai';

export default function QuizSummaryView({
  questions = [],
  firstPassMistakes = [],
  quizMode,
  chainTitle,
  currentLesson = {},
  levelCode,
  nextUnlockedLevel,
  nextChain,
  nextLesson,
  currentChain,
  isUpperLevel = false,
  onStartChain,
  onNextLesson,
  onRetake,
  onReviewGuide,
  onExit,
  onStartSkipExam,
  onStartPractice,
  onStartLearning,
  onLearnAgain,
  isGeneratingQuiz = false,
  navigate,
}) {
  const initialTotal = questions.length;
  const initialCorrect = Math.max(0, initialTotal - firstPassMistakes.length);
  const initialAccuracyPercent =
    initialTotal > 0 ? Math.max(0, Math.round((initialCorrect / initialTotal) * 100)) : 0;
  const passingCount = Math.ceil(initialTotal * 0.8);

  const isSkipMode = quizMode === 'skip';
  const isExam = Boolean(
    currentLesson?.isExam ||
    currentLesson?.id?.includes('exam') ||
    currentLesson?.id === 'n5-level-exam' ||
    currentLesson?.id === 'n4-level-exam' ||
    currentLesson?.id === 'n3-level-exam'
  );

  const hasNextLevelCurriculum = levelCode === 'N5' || levelCode === 'N4';
  const isSkipPassed = isSkipMode && initialTotal > 0 && initialAccuracyPercent >= 80;
  const isExamPassed = isExam && initialTotal > 0 && initialAccuracyPercent >= 80;

  return (
    <div className="practice-session-container">
      <div className="practice-victory-card">
        <div className="practice-trophy-icon">
          {isExamPassed ? (
            <AiOutlineTrophy size={52} />
          ) : isSkipMode && isSkipPassed ? (
            <AiOutlineThunderbolt size={50} />
          ) : (
            <AiOutlineTrophy size={48} />
          )}
        </div>
        <h2>
          {isSkipMode
            ? isSkipPassed ? 'Lesson Skipped & Unlocked!' : 'Skip Test Incomplete'
            : isExam
              ? isExamPassed ? `JLPT ${levelCode} Certification Passed!` : `Exam Score: ${initialAccuracyPercent}%`
              : quizMode === 'chain'
                ? `Chain Completed: ${chainTitle || 'Targeted Drill'}!`
                : quizMode === 'learning'
                  ? 'Learning Quiz Complete!'
                  : 'Practice Complete!'}
        </h2>
        <p className="practice-victory-sub">
          {isSkipMode
            ? isSkipPassed
              ? `Outstanding! You scored ${initialAccuracyPercent}% and demonstrated mastery of ${currentLesson.shortTitle || currentLesson.title}. Progression has been unlocked!`
              : `You scored ${initialAccuracyPercent}%. An accuracy of 80% or higher is required to skip this lesson. Please study the lesson guide or try again.`
            : isExam
              ? isExamPassed
                ? hasNextLevelCurriculum
                  ? `Congratulations! You scored ${initialAccuracyPercent}% on the Comprehensive Level Exam. JLPT ${nextUnlockedLevel} is now officially unlocked on your dashboard!`
                  : `Congratulations! You scored ${initialAccuracyPercent}% and passed the JLPT ${levelCode} Mastery Capstone Exam, completing the N5–N3 curriculum!`
                : `You scored ${initialAccuracyPercent}%. A passing grade of 80% (${passingCount}/${initialTotal}) is required${hasNextLevelCurriculum ? ` to unlock JLPT ${nextUnlockedLevel}` : ' to earn JLPT N3 certification'}. Review the curriculum topics and retake the exam when ready.`
              : quizMode === 'chain'
                ? `Great work! You scored ${initialAccuracyPercent}% and cleared ${chainTitle || 'this drill'}!`
                : quizMode === 'learning'
                  ? `You've walked through the formulas, pronunciation, meanings, and sentence patterns for ${currentLesson.shortTitle || currentLesson.title}!`
                  : currentLesson.id === 'kanji-n5-mastery'
                    ? 'Randomized N5 Kanji reading quiz completed and character statistics updated!'
                    : 'All questions and review items have been completed and mastered.'}
        </p>

        <div className="victory-stats-grid">
          <div className="v-stat-card">
            <span className="v-stat-label">Initial Accuracy</span>
            <span className="v-stat-val">{initialAccuracyPercent}%</span>
          </div>
          <div className="v-stat-card">
            <span className="v-stat-label">Questions Completed</span>
            <span className="v-stat-val">
              {initialTotal} / {initialTotal}
            </span>
          </div>
          <div className="v-stat-card">
            <span className="v-stat-label">Mistakes Reviewed</span>
            <span className="v-stat-val">
              {firstPassMistakes.length === 0
                ? 'None (Perfect!)'
                : `${firstPassMistakes.length} Reviewed`}
            </span>
          </div>
        </div>

        {quizMode === 'chain' ? (
          <div className="victory-actions learning-victory-actions">
            {nextChain && (
              <button
                className="practice-btn-primary"
                onClick={() => onStartChain ? onStartChain(nextChain) : onExit()}
              >
                <span>Next Chain: {nextChain.chainTitle || 'Next Chain'}</span>
                <AiOutlineArrowRight size={16} />
              </button>
            )}
            {!nextChain && nextLesson && (
              <button
                className="practice-btn-primary"
                onClick={() => onNextLesson ? onNextLesson(nextLesson) : navigate(`/learn/${levelCode.toLowerCase()}/${nextLesson.id}`)}
              >
                <span>Next Lesson</span>
                <AiOutlineArrowRight size={16} />
              </button>
            )}
            <button className="practice-btn-secondary" onClick={onRetake}>
              <AiOutlineReload size={16} /> Retake Chain
            </button>
            <button className="practice-btn-secondary" onClick={onReviewGuide || onExit}>
              <AiOutlineBook size={16} /> Return to Lesson Guide
            </button>
          </div>
        ) : isSkipMode ? (
          <div className="victory-actions learning-victory-actions">
            {isSkipPassed && nextLesson && (
              <button
                className="practice-btn-primary"
                onClick={() => onNextLesson ? onNextLesson(nextLesson) : navigate(`/learn/${levelCode.toLowerCase()}/${nextLesson.id}`)}
              >
                <AiOutlineArrowRight size={16} /> Next Lesson
              </button>
            )}
            {isSkipPassed ? (
              <button className="practice-btn-secondary" onClick={onReviewGuide || onExit}>
                <AiOutlineBook size={16} /> Review Lesson Guide
              </button>
            ) : (
              <button className="practice-btn-primary" onClick={onStartSkipExam}>
                <AiOutlineReload size={16} /> Try Skip Test Again
              </button>
            )}
            <button className="practice-btn-secondary" onClick={() => navigate('/learn')}>
              <AiOutlineArrowLeft size={16} /> Return to Lessons
            </button>
          </div>
        ) : isExam ? (
          <div className="victory-actions learning-victory-actions">
            {isExamPassed ? (
              <button
                className="practice-btn-primary"
                onClick={() => navigate('/learn')}
              >
                <AiOutlineTrophy size={16} />{' '}
                {hasNextLevelCurriculum ? `Go to JLPT ${nextUnlockedLevel}` : 'Return to Curriculum'}
              </button>
            ) : (
              <button
                type="button"
                className="practice-btn-primary"
                onClick={onStartPractice}
                disabled={isGeneratingQuiz}
              >
                <AiOutlineReload size={16} /> {isGeneratingQuiz ? 'Preparing Quiz...' : 'Retake Exam'}
              </button>
            )}
            <button className="practice-btn-secondary" onClick={() => navigate('/learn')}>
              <AiOutlineArrowLeft size={16} /> Return to Lessons
            </button>
          </div>
        ) : (
          <div className={`victory-actions ${quizMode === 'learning' ? 'learning-victory-actions' : ''}`}>
            {quizMode === 'learning' ? (
              <>
                <button
                  type="button"
                  className="practice-btn-primary"
                  onClick={onStartPractice}
                  disabled={isGeneratingQuiz}
                >
                  <AiOutlineArrowRight size={16} /> {isGeneratingQuiz ? 'Preparing Quiz...' : 'Start Practice Quiz'}
                </button>
                <button type="button" className="practice-btn-secondary" onClick={onStartLearning || onLearnAgain} disabled={isGeneratingQuiz}>
                  <AiOutlineReload size={16} /> Learn Again
                </button>
                <button type="button" className="practice-btn-secondary" onClick={onReviewGuide || onExit}>
                  <AiOutlineArrowLeft size={16} /> Return
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="practice-btn-secondary"
                  onClick={onStartPractice}
                  disabled={isGeneratingQuiz}
                >
                  <AiOutlineReload size={16} /> {isGeneratingQuiz ? 'Preparing Quiz...' : 'Practice Again'}
                </button>
                {!isUpperLevel && onStartLearning && (
                  <button className="practice-btn-secondary" onClick={onStartLearning}>
                    <AiOutlineBook size={16} /> Take Learning Quiz
                  </button>
                )}
                <button className="practice-btn-secondary" onClick={onReviewGuide || onExit}>
                  <AiOutlineBook size={16} /> Review Guide & Checklist
                </button>
                {nextLesson && (
                  <button
                    className="practice-btn-primary"
                    onClick={() => onNextLesson ? onNextLesson(nextLesson) : navigate(`/learn/${levelCode.toLowerCase()}/${nextLesson.id}`)}
                  >
                    Next Lesson <AiOutlineArrowRight size={16} />
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

