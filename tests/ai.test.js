import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { generateFallbackAnalysis } from '../src/services/aiService.js';

const require = createRequire(import.meta.url);
const { extractJsonFromLLM, sanitizeAiField, sanitizeUserText } = require('../src/utils/aiJson.cjs');

test('extractJsonFromLLM parses fenced JSON and ignores braces inside strings or trailing prose', () => {
  const raw = [
    'Here is the feedback you requested:',
    '```json',
    '{"grammarScore": 88, "explanation": "Keep pattern {A} vs {B} clear."}',
    '```',
    'Note: remember {extra braces} outside JSON should be ignored.',
  ].join('\n');

  const parsed = extractJsonFromLLM(raw);
  assert.deepEqual(parsed, {
    grammarScore: 88,
    explanation: 'Keep pattern {A} vs {B} clear.',
  });

  assert.throws(() => extractJsonFromLLM('not valid json {unclosed'), /No valid JSON object/);
});

test('sanitizeAiField and sanitizeUserText strip HTML/control characters cleanly', () => {
  assert.equal(
    sanitizeAiField('  <b>Hello</b> &amp; ::tag:: world  '),
    'Hello &  world'
  );
  assert.equal(sanitizeUserText('abc\x07def', 5), 'abcde');
});

test('generateFallbackAnalysis scores non-Japanese input low and catches おいしいでした errors', () => {
  const nonJp = generateFallbackAnalysis('hello world test');
  assert.equal(nonJp.isFallback, true);
  assert.ok(nonJp.score <= 25);

  const adjPastError = generateFallbackAnalysis('このラーメンはおいしいでした。');
  assert.equal(adjPastError.isFallback, true);
  assert.ok(adjPastError.score < 100);
  assert.ok(adjPastError.nativeAlternative.includes('おいしかったです'));
  assert.ok(adjPastError.corrections.length >= 1);

  const natural = generateFallbackAnalysis('私は毎日日本語を勉強しています。', 'N5');
  assert.equal(natural.isFallback, true);
  assert.ok(natural.score >= 80);
});
