import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { offScaleLengths, onSpacingScale } from '../scripts/verification/spacing.ts';

test('multiples of 4px up to 64 sit on the scale', () => {
  for (const px of [0, 8, 16, 24, 48, 64]) {
    assert.equal(onSpacingScale(px), true, String(px));
  }
});

test('10px and 14px fall off the scale', () => {
  assert.equal(onSpacingScale(10), false);
  assert.equal(onSpacingScale(14), false);
  assert.equal(onSpacingScale(68), false);
  assert.equal(onSpacingScale(1.5), false);
});

test('a stylesheet reports only the off-scale lengths', () => {
  const css = 'main { padding: 16px 10px; margin: 0 0 14px; gap: 8px; }';
  assert.deepEqual(offScaleLengths(css), [10, 14]);
});
