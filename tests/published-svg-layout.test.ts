import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'bun:test';
import { svgLayoutViolations } from '../scripts/svg-layout.ts';
import { figureFiles, validateFigure } from '../scripts/knowledge-images.ts';

test('all published static SVGs comply with the layout rules', () => {
  const failures = figureFiles.flatMap(file => {
    const bytes = readFileSync(new URL(`../${file}`, import.meta.url));
    validateFigure(file, bytes);
    return svgLayoutViolations(file, bytes).map(issue => `${file}: ${issue}`);
  });
  assert.deepEqual(failures, [], 'published figures must satisfy the layout rules');
});
