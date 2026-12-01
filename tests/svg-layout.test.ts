import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'bun:test';
import { svgLayoutViolations } from '../scripts/svg-layout.ts';

function diagnostics(name: string) {
  const fixture = new URL(`./fixtures/svg-layout/${name}`, import.meta.url);
  const issues = svgLayoutViolations(name, readFileSync(fixture));
  assert.ok(!issues.some(issue => issue.startsWith('layout measurement failed')), issues.join('\n'));
  return issues;
}

test('weekly review loop detects the short straight run and tight corridor', () => {
  const issues = diagnostics('weekly-loop.svg');
  assert.ok(issues.includes('final straight run at (48, 82): 10.00 < 24'), 'weekly loop must reject the 10-unit approach');
  assert.ok(issues.some(issue => issue.startsWith('edge–node gap at (48, 82)')), 'weekly loop must reject the tight node corridor');
});

test('factory flow detects both unmarked reverse arrows', () => {
  const issues = diagnostics('factory.svg');
  assert.ok(issues.includes('unmarked reverse arrow at (320, 188)'), 'factory must reject the unmarked upward control arrow');
  assert.ok(issues.includes('unmarked reverse arrow at (432, 274)'), 'factory must reject the unmarked leftward engineer arrow');
});

test('the original screen flow detects the leftward approval', () => {
  assert.ok(diagnostics('screen-flow-before.svg').includes('unmarked reverse arrow at (302, 860)'),
    'original screen flow must reject the leftward approval');
});

test('outer margin includes inherited stroke and nested group translations', () => {
  assert.deepEqual(diagnostics('stroked-transform.svg'), ['outer margin left: 7.00 < 8'],
    'the translated painted stroke must leave only seven units');
});
