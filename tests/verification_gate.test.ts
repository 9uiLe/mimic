import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'bun:test';
import { expectedFigures, judgeTask, type TextRow, type ViewMeasure } from '../scripts/verification/judge.ts';

const row = (overrides: Partial<TextRow> = {}): TextRow => ({
  text: '186',
  fontSize: 18,
  fontWeight: '400',
  contrast: 7,
  clipped: false,
  covered: false,
  role: 'body',
  ...overrides,
});

const scene = (texts: TextRow[], overflowX = false): ViewMeasure[] => [
  { viewport: 1280, scrollWidth: 1280, innerWidth: 1280, overflowX: false, texts },
  { viewport: 390, scrollWidth: overflowX ? 520 : 390, innerWidth: 390, overflowX, texts },
];

test('matching figures, size, and contrast pass', () => {
  const judgment = judgeTask({ views: scene([row()]) }, { value: 186 });
  assert.equal(judgment.pass, true);
});

test('comma grouped digits match the source number', () => {
  const judgment = judgeTask({ views: scene([row({ text: '1,280' })]) }, { total: 1280 });
  assert.equal(judgment.pass, true);
  assert.deepEqual(expectedFigures({ total: 1280 }), ['1280']);
});

test('a source number shorter than three digits is missing from the visible scan', () => {
  const judgment = judgeTask({ views: scene([row({ text: '12' })]) }, { total: 12 });
  assert.equal(judgment.failures.some((item) => item.check === 'numbers' && item.missing?.includes('12')), true);
});

test('an extra three-digit run fails', () => {
  const judgment = judgeTask({ views: scene([row({ text: '186 と 999' })]) }, { value: 186 });
  assert.equal(judgment.failures.some((item) => item.check === 'numbers' && item.extra?.includes('999')), true);
});

test('clipped text fails', () => {
  const judgment = judgeTask({ views: scene([row({ clipped: true })]) }, { value: 186 });
  assert.equal(judgment.failures.some((item) => item.check === 'clipped'), true);
});

test('body text under 16px fails and a 14px note passes', () => {
  const small = judgeTask({ views: scene([row({ fontSize: 15 })]) }, { value: 186 });
  assert.equal(small.failures.some((item) => item.check === 'font-size'), true);
  const note = judgeTask({ views: scene([row({ fontSize: 14, role: 'note' })]) }, { value: 186 });
  assert.equal(note.pass, true);
});

test('contrast follows 4.5 under 18px and 3 from 18px', () => {
  const tight = judgeTask({ views: scene([row({ fontSize: 16, contrast: 4 })]) }, { value: 186 });
  assert.equal(tight.failures.some((item) => item.check === 'contrast'), true);
  const large = judgeTask({ views: scene([row({ fontSize: 18, contrast: 4 })]) }, { value: 186 });
  assert.equal(large.pass, true);
  const unknown = judgeTask({ views: scene([row({ contrast: null })]) }, { value: 186 });
  assert.equal(unknown.failures.some((item) => item.check === 'contrast'), true);
});

test('overlap fails', () => {
  const judgment = judgeTask({ views: scene([row({ covered: true })]) }, { value: 186 });
  assert.equal(judgment.failures.some((item) => item.check === 'overlap'), true);
});

test('horizontal overflow fails only at 390', () => {
  const narrow = judgeTask({ views: scene([row()], true) }, { value: 186 });
  assert.equal(narrow.failures.some((item) => item.check === 'overflow-x' && item.viewport === 390), true);
  const wideOnly: ViewMeasure[] = [
    { viewport: 1280, scrollWidth: 1400, innerWidth: 1280, overflowX: true, texts: [row()] },
    { viewport: 390, scrollWidth: 390, innerWidth: 390, overflowX: false, texts: [row()] },
  ];
  assert.equal(judgeTask({ views: wideOnly }, { value: 186 }).pass, true);
});

test('skipping the 390 viewport fails the overflow check', () => {
  const views: ViewMeasure[] = [
    { viewport: 1280, scrollWidth: 1280, innerWidth: 1280, overflowX: false, texts: [row()] },
  ];
  const judgment = judgeTask({ views }, { value: 186 });
  assert.equal(judgment.failures.some((item) => item.check === 'overflow-x' && item.detail === 'not-measured'), true);
});

const walkNumbers = (value: unknown, label: string): void => {
  if (typeof value === 'number') {
    assert.equal(Number.isInteger(value) && value >= 100, true, `${label} has ${value}`);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) walkNumbers(item, label);
    return;
  }
  if (value && typeof value === 'object') {
    for (const item of Object.values(value)) walkNumbers(item, label);
  }
};

test('the fixed set covers every design domain', async () => {
  const manifest = JSON.parse(await readFile(new URL('../verification/tasks.json', import.meta.url), 'utf8')) as {
    tasks: { id: string; domain: string }[];
  };
  const domains = new Set(manifest.tasks.map((task) => task.domain));
  for (const domain of ['explain', 'app', 'landing', 'diagram', 'slide']) {
    assert.equal(domains.has(domain), true, domain);
  }
  for (const task of manifest.tasks) {
    const sourceUrl = new URL(`../verification/tasks/${task.id}/source.json`, import.meta.url);
    const htmlUrl = new URL(`../verification/tasks/${task.id}/index.html`, import.meta.url);
    walkNumbers(JSON.parse(await readFile(sourceUrl, 'utf8')), task.id);
    assert.equal((await readFile(htmlUrl, 'utf8')).includes('<html'), true, task.id);
  }
});
