/**
 * Universal Lesson Preview Sentence Utility
 * Extracts or curates an authentic Japanese sentence and English translation
 * for any lesson card across JLPT N5, N4, and N3.
 */

export function getLessonPreviewExample(lesson) {
  if (!lesson) return null;

  // 1. Direct explicit preview if declared on the lesson object
  if (lesson.previewExample?.jp) {
    return lesson.previewExample;
  }

  // 2. Scan all sections for the first valid Japanese example sentence
  if (Array.isArray(lesson.sections)) {
    for (const sec of lesson.sections) {
      if (Array.isArray(sec.examples)) {
        const found = sec.examples.find(
          (e) => (e?.jp || e?.ja) && /[\u3040-\u30ff\u4e00-\u9faf]/.test(e.jp || e.ja)
        );
        if (found) {
          return {
            jp: (found.jp || found.ja).trim(),
            en: (found.en || '').trim(),
            romaji: (found.romaji || '').trim(),
          };
        }
      }
    }
  }

  // 3. Scan flat examples array (used by 29 N5 lessons)
  if (Array.isArray(lesson.examples)) {
    const found = lesson.examples.find(
      (e) => (e?.jp || e?.ja) && /[\u3040-\u30ff\u4e00-\u9faf]/.test(e.jp || e.ja)
    );
    if (found) {
      return {
        jp: (found.jp || found.ja).trim(),
        en: (found.en || '').trim(),
        romaji: (found.romaji || '').trim(),
      };
    }
  }

  // 4. Scan quiz audio-listening questions as fallback
  if (Array.isArray(lesson.quiz)) {
    const audioQ = lesson.quiz.find(
      (q) => q.audioText && /[\u3040-\u30ff\u4e00-\u9faf]/.test(q.audioText)
    );
    if (audioQ) {
      return {
        jp: audioQ.audioText.trim(),
        en: (audioQ.prompt || lesson.subtitle || lesson.title).replace(/Listen.*?:?\s*/i, '').trim(),
        romaji: (audioQ.romaji || '').trim(),
      };
    }
  }

  // 5. Curated authentic Japanese sentences for special edge cases & capstone exams
  const curations = {
    'demonstratives-kore-sore-are': {
      jp: 'これは 日本語の 本です。',
      en: 'This is a Japanese book.',
      romaji: 'kore wa nihongo no hon desu.',
    },
    'n5-level-exam': {
      jp: '日本語能力試験N5の 総合テストを 始めましょう。',
      en: "Let's begin the comprehensive JLPT N5 test.",
      romaji: 'nihongo nouryoku shiken N5 no sougou tesuto o hajimemashou.',
    },
    'n4-level-exam': {
      jp: '日本語能力試験N4の 実力判定テストを 行います。',
      en: 'We will conduct the JLPT N4 proficiency exam.',
      romaji: 'nihongo nouryoku shiken N4 no jitsuryoku hantei tesuto o okonaimasu.',
    },
    'n3-level-exam': {
      jp: 'JLPT N3レベルの 総合実戦模試に 挑戦しましょう。',
      en: "Let's take on the JLPT N3 comprehensive practice exam.",
      romaji: 'JLPT N3 reberu no sougou jissen moshi ni chousen shimashou.',
    },
  };

  if (curations[lesson.id]) {
    return curations[lesson.id];
  }

  // 6. Generic safe fallback if any title has Japanese
  if (lesson.shortTitle && /[\u3040-\u30ff\u4e00-\u9faf]/.test(lesson.shortTitle)) {
    return {
      jp: lesson.shortTitle,
      en: lesson.subtitle || lesson.title,
      romaji: '',
    };
  }

  return null;
}
