import test from 'node:test';
import assert from 'node:assert/strict';

import {
  prepareQuestionForSession,
  prepareQuizQuestions,
  getWordBankCorrectAnswer,
  resolveWordBankTokens,
  extractOptionDisplay,
} from '../src/utils/quizPrep.js';

test('prepareQuestionForSession remaps correctAnswer and romajiOptions when shuffling', () => {
  const original = {
    question: 'Which particle marks the topic?',
    options: ['は', 'を', 'が', 'に'],
    romajiOptions: ['wa', 'o', 'ga', 'ni'],
    correctAnswer: 0,
  };
  const originalSnapshot = JSON.stringify(original);

  for (let i = 0; i < 20; i++) {
    const prepared = prepareQuestionForSession(original);
    assert.equal(prepared.options.length, 4);
    assert.equal(prepared.options[prepared.correctAnswer], 'は');
    assert.equal(prepared.romajiOptions[prepared.correctAnswer], 'wa');
    assert.deepEqual(new Set(prepared.options), new Set(original.options));
  }

  assert.equal(JSON.stringify(original), originalSnapshot, 'original question must not be mutated');
});

test('prepareQuestionForSession preserves positional options like "All of the above"', () => {
  const original = {
    question: 'Select all true statements:',
    options: ['Option A', 'Option B', 'Option C', 'All of the above'],
    correctAnswer: 3,
  };

  for (let i = 0; i < 10; i++) {
    const prepared = prepareQuestionForSession(original);
    assert.deepEqual(prepared.options, original.options);
    assert.equal(prepared.correctAnswer, 3);
  }
});

test('prepareQuizQuestions resolves numeric word-bank indices before shuffling chips', () => {
  const q = {
    type: 'word-bank',
    prompt: 'Translate: I read a book.',
    chips: ['私は', '読みます', '本を'],
    correctOrder: [0, 2, 1],
  };

  const tokens = resolveWordBankTokens(q);
  assert.deepEqual(tokens, ['私は', '本を', '読みます']);

  const preparedList = prepareQuizQuestions([q]);
  assert.equal(preparedList.length, 1);
  const prepared = preparedList[0];

  assert.deepEqual(prepared.correctOrder, ['私は', '本を', '読みます']);
  assert.notEqual(
    prepared.chips.join(''),
    '私は本を読みます',
    'multi-chip word bank should not remain pre-solved in exact answer order'
  );
  assert.deepEqual(new Set(prepared.chips), new Set(q.chips));

  const answerInfo = getWordBankCorrectAnswer(prepared);
  assert.equal(answerInfo.normalized, '私は本を読みます');
});

test('extractOptionDisplay splits parenthesized romaji cleanly', () => {
  assert.deepEqual(extractOptionDisplay('みず (mizu)', null), {
    mainText: 'みず',
    romajiText: 'mizu',
  });
  assert.deepEqual(extractOptionDisplay('みず', 'みず'), {
    mainText: 'みず',
    romajiText: null,
  });
});
