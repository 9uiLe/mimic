// 見出しの見本SVGを examples/variables.json から生成する。
// 実行: bun knowledge/heading-visual-variables/scripts/render-specimens.ts
// 見本以外の文字設定は fixed に固定し、variables の各項目だけを段階的に変える。

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { svgLayoutViolations } from '../../../scripts/svg-layout.ts';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const exampleDir = path.resolve(scriptDir, '../examples');
const CAPTION_SIZE = 15;
const PAD = 28;
const COLUMN_X = 48;
const COLUMN_WIDTH = 640;

interface Step {
  value: number | string;
  caption: string;
}

interface VariableSpec {
  id: string;
  title: string;
  description: string;
  vary: string;
  lines?: string[];
  before?: string;
  heading?: string;
  after?: string;
  steps: Step[];
}

interface SpecimenDefinition {
  background: string;
  canvasWidth: number;
  fixed: {
    fontSize: number;
    fontWeight: number;
    letterSpacing: number;
    fill: string;
    fontFamily: string;
    sample: string;
  };
  variables: VariableSpec[];
}

interface PaintedText {
  x: number;
  y: number;
  size: number;
  weight: number;
  spacing: number;
  fill: string;
  family: string;
  anchor: string;
  content: string;
}

const NARROW_GLYPHS = new Map(Object.entries({
  i: .25, l: .25, I: .31, m: .88, w: .75, M: .85, W: .97, f: .35, r: .36, t: .36, j: .27,
  ' ': .32, '.': .29, ',': .29, ':': .31, '/': .4, '-': .39,
}));
const WIDE_GLYPH = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\u3000-\u303f\uff01-\uff60\uffe0-\uffe6]/u;

function glyphWidth(character: string) {
  const narrowWidth = NARROW_GLYPHS.get(character);
  if (narrowWidth !== undefined) return narrowWidth;
  if (WIDE_GLYPH.test(character)) return 1;
  if (/^[0-9]$/.test(character)) return .65;
  if (/^\p{Uppercase}$/u.test(character)) return .7;
  return /^[\p{Letter}\p{Number}]$/u.test(character) ? .58 : .5;
}

function textWidth(content: string, size: number, weight: number, spacing: number) {
  const advances = [...content].filter(character => !/\p{Mark}/u.test(character)).map(glyphWidth);
  const heavy = ['bold', '600', '700', '800', '900'].includes(String(weight)) ? .055 : 0;
  const letters = content.match(/[a-z]/gi)?.length ?? 0;
  const extra = letters >= 10 ? size * .65 : 0;
  return size * (advances.reduce((sum, advance) => sum + advance, 0)
    + advances.filter(advance => advance < 1).length * heavy) + advances.length * spacing + extra;
}

function escapeXml(value: string) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
  })[character]!);
}

function paint(text: PaintedText) {
  return [
    '<text',
    `  x="${text.x}" y="${text.y}" fill="${text.fill}"`,
    `  font-family="${text.family}" font-size="${text.size}"`,
    `  font-weight="${text.weight}" letter-spacing="${text.spacing}"`,
    `  text-anchor="${text.anchor}">${escapeXml(text.content)}</text>`,
  ];
}

function readDefinition(source: string): SpecimenDefinition {
  const parsed: unknown = JSON.parse(source);
  if (typeof parsed !== 'object' || parsed === null) throw new Error('specimen definition must be an object');
  return parsed as SpecimenDefinition;
}

function renderVariable(spec: VariableSpec, definition: SpecimenDefinition) {
  const fixed = definition.fixed;
  const width = definition.canvasWidth;
  const lines: string[] = [];
  let cursor = PAD;
  const bands: string[] = [];
  for (const step of spec.steps) {
    const captionY = cursor + CAPTION_SIZE * 0.98;
    lines.push(...paint({
      x: COLUMN_X, y: round(captionY), size: CAPTION_SIZE, weight: 400, spacing: 0,
      fill: '#444444', family: 'sans-serif', anchor: 'start', content: step.caption,
    }));
    const captionBottom = captionY + CAPTION_SIZE * 0.24;
    if (spec.vary === 'followingGap') {
      cursor = placeCluster(lines, fixed, spec, Number(step.value), captionBottom);
    } else if (spec.vary === 'textAnchor') {
      cursor = placeAligned(lines, bands, fixed, spec, String(step.value), captionBottom, width);
    } else if (spec.vary === 'lineHeight') {
      cursor = placeLines(lines, fixed, spec, Number(step.value), captionBottom);
    } else {
      cursor = placeSingle(lines, fixed, spec, step.value, captionBottom);
    }
    cursor += 36;
  }
  const height = Math.ceil(cursor - 36 + PAD);
  const body = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"`,
    `  viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="figure-title figure-desc">`,
    `  <title id="figure-title">${escapeXml(spec.title)}</title>`,
    '  <desc id="figure-desc">',
    `    ${escapeXml(spec.description)}`,
    '    段階の値以外は固定している。効果の測定結果ではない。',
    '  </desc>',
    `  <rect width="${width}" height="${height}" fill="${definition.background}"/>`,
    ...bands,
    ...lines.map(line => `  ${line}`),
    '</svg>',
    '',
  ];
  return body.join('\n');
}

function round(value: number) {
  return Math.round(value * 100) / 100;
}

function styleFor(fixed: SpecimenDefinition['fixed'], spec: VariableSpec, value: number | string) {
  return {
    fontSize: spec.vary === 'fontSize' ? Number(value) : fixed.fontSize,
    fontWeight: spec.vary === 'fontWeight' ? Number(value) : fixed.fontWeight,
    letterSpacing: spec.vary === 'letterSpacing' ? Number(value) : fixed.letterSpacing,
    fill: spec.vary === 'fill' ? String(value) : fixed.fill,
    fontFamily: spec.vary === 'fontFamily' ? String(value) : fixed.fontFamily,
  };
}

function placeSingle(
  lines: string[], fixed: SpecimenDefinition['fixed'], spec: VariableSpec,
  value: number | string, captionBottom: number,
) {
  const style = styleFor(fixed, spec, value);
  const y = captionBottom + 18 + style.fontSize * 0.98;
  lines.push(...paint({
    x: COLUMN_X, y: round(y), size: style.fontSize, weight: style.fontWeight,
    spacing: style.letterSpacing, fill: style.fill, family: style.fontFamily,
    anchor: 'start', content: fixed.sample,
  }));
  return y + style.fontSize * 0.24;
}

function placeLines(
  lines: string[], fixed: SpecimenDefinition['fixed'], spec: VariableSpec,
  ratio: number, captionBottom: number,
) {
  const style = styleFor(fixed, spec, ratio);
  const rows = spec.lines ?? [fixed.sample];
  let y = captionBottom + 18 + style.fontSize * 0.98;
  for (const row of rows) {
    lines.push(...paint({
      x: COLUMN_X, y: round(y), size: style.fontSize, weight: style.fontWeight,
      spacing: style.letterSpacing, fill: style.fill, family: style.fontFamily,
      anchor: 'start', content: row,
    }));
    y += style.fontSize * ratio;
  }
  return y - style.fontSize * ratio + style.fontSize * 0.24;
}

function placeAligned(
  lines: string[], bands: string[], fixed: SpecimenDefinition['fixed'], spec: VariableSpec,
  anchor: string, captionBottom: number, canvasWidth: number,
) {
  const style = styleFor(fixed, spec, anchor);
  const y = captionBottom + 18 + style.fontSize * 0.98;
  const top = y - style.fontSize * 0.98 - 8;
  const bottom = y + style.fontSize * 0.24 + 8;
  const bandRight = COLUMN_X + COLUMN_WIDTH;
  if (bandRight > canvasWidth - PAD) throw new Error('alignment column exceeds the canvas');
  const width = textWidth(fixed.sample, style.fontSize, style.fontWeight, style.letterSpacing);
  const left = anchor === 'middle' ? COLUMN_X + COLUMN_WIDTH / 2 - width / 2
    : anchor === 'end' ? bandRight - width : COLUMN_X;
  if (left - style.fontSize * 0.05 < PAD) throw new Error('aligned heading crosses the margin');
  bands.push(
    `<rect x="${COLUMN_X}" y="${round(top)}" width="${COLUMN_WIDTH}" height="${round(bottom - top)}" fill="#F3F3F3"/>`,
  );
  const x = anchor === 'middle' ? COLUMN_X + COLUMN_WIDTH / 2 : anchor === 'end' ? bandRight : COLUMN_X;
  lines.push(...paint({
    x: round(x), y: round(y), size: style.fontSize, weight: style.fontWeight,
    spacing: style.letterSpacing, fill: style.fill, family: style.fontFamily,
    anchor, content: fixed.sample,
  }));
  return bottom;
}

function placeCluster(
  lines: string[], fixed: SpecimenDefinition['fixed'], spec: VariableSpec,
  gap: number, captionBottom: number,
) {
  const contextSize = 16;
  const before = spec.before ?? '';
  const heading = spec.heading ?? fixed.sample;
  const after = spec.after ?? '';
  const beforeY = captionBottom + 16 + contextSize * 0.98;
  lines.push(...paint({
    x: COLUMN_X, y: round(beforeY), size: contextSize, weight: 400, spacing: 0,
    fill: '#333333', family: 'sans-serif', anchor: 'start', content: before,
  }));
  const headingY = beforeY + contextSize * 0.24 + 40 + fixed.fontSize * 0.98;
  lines.push(...paint({
    x: COLUMN_X, y: round(headingY), size: fixed.fontSize, weight: fixed.fontWeight,
    spacing: fixed.letterSpacing, fill: fixed.fill, family: fixed.fontFamily,
    anchor: 'start', content: heading,
  }));
  const afterY = headingY + fixed.fontSize * 0.24 + gap + contextSize * 0.98;
  lines.push(...paint({
    x: COLUMN_X, y: round(afterY), size: contextSize, weight: 400, spacing: 0,
    fill: '#333333', family: 'sans-serif', anchor: 'start', content: after,
  }));
  return afterY + contextSize * 0.24;
}

const definition = readDefinition(await readFile(path.join(exampleDir, 'variables.json'), 'utf8'));
await mkdir(exampleDir, { recursive: true });
const failures: string[] = [];
for (const spec of definition.variables) {
  const file = `${spec.id}.svg`;
  const markup = renderVariable(spec, definition);
  const target = path.join(exampleDir, file);
  await writeFile(target, markup);
  const issues = svgLayoutViolations(`knowledge/heading-visual-variables/examples/${file}`, Buffer.from(markup));
  for (const issue of issues) failures.push(`${file}: ${issue}`);
}
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`rendered ${definition.variables.length} heading specimens`);
}
