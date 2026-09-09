import assert from 'node:assert/strict';
import test from 'node:test';

import {
  countImages,
  countWords,
  estimateReading,
  formatDuration,
  stripCodeFences,
} from '../src/estimate.ts';

const sample = [
  '# Title',
  '',
  'Two words [link](https://example.org) and ![diagram](img/flow.png).',
  '',
  '```ts',
  'const a = 1;',
  'const b = 2;',
  '```',
  '',
  'Closing sentence here.',
].join('\n');

test('code fences are removed and counted', () => {
  const { text, codeLines } = stripCodeFences(sample);
  assert.equal(codeLines, 2);
  assert.equal(text.includes('const a = 1;'), false);
});

test('images are counted separately', () => {
  assert.equal(countImages(sample), 1);
});

test('word count ignores markup and image targets', () => {
  const { text } = stripCodeFences(sample);
  assert.equal(countWords(text), 8);
});

test('estimate combines prose, code and image budgets', () => {
  const stats = estimateReading(sample, 220);
  assert.equal(stats.words, 8);
  assert.equal(stats.codeLines, 2);
  assert.equal(stats.images, 1);
  assert.equal(stats.seconds, Math.round((8 / 220) * 60 + 2 * 1.5 + 12));
});

test('formatDuration renders minutes and seconds', () => {
  assert.equal(formatDuration(17), '17s');
  assert.equal(formatDuration(60), '1m 0s');
  assert.equal(formatDuration(252), '4m 12s');
});
