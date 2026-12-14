import path from 'node:path';

export const figureFiles = Object.freeze([
  'knowledge/c4-model/examples/c4-context.svg',
  'knowledge/c4-model/examples/c4-container.svg',
  'knowledge/c4-model/examples/c4-component.svg',
  'knowledge/c4-model/examples/c4-code.svg',
  'knowledge/c4-model/examples/c4-deployment.svg',
  'knowledge/c4-model/examples/c4-dynamic.svg',
  'knowledge/uml/examples/uml-use-case.svg',
  'knowledge/uml/examples/uml-class.svg',
  'knowledge/uml/examples/uml-component.svg',
  'knowledge/uml/examples/uml-deployment.svg',
  'knowledge/uml/examples/uml-sequence.svg',
  'knowledge/uml/examples/uml-activity.svg',
  'knowledge/uml/examples/uml-state.svg',
  'knowledge/data-flow-diagrams/examples/dfd-context.svg',
  'knowledge/data-flow-diagrams/examples/dfd-logical.svg',
  'knowledge/data-flow-diagrams/examples/dfd-physical.svg',
  'knowledge/data-flow-diagrams/examples/dfd-trust-boundary.svg',
  'knowledge/entity-relationship-diagrams/examples/er-conceptual.svg',
  'knowledge/entity-relationship-diagrams/examples/er-logical.svg',
  'knowledge/entity-relationship-diagrams/examples/er-physical.svg',
  'knowledge/statistical-charts/examples/chart-line.svg',
  'knowledge/statistical-charts/examples/chart-bar.svg',
  'knowledge/statistical-charts/examples/chart-histogram.svg',
  'knowledge/statistical-charts/examples/chart-boxplot.svg',
  'knowledge/statistical-charts/examples/chart-scatter.svg',
  'knowledge/statistical-charts/examples/chart-heatmap.svg',
  'knowledge/statistical-charts/examples/chart-stacked-bar.svg',
  'knowledge/statistical-charts/examples/chart-stacked-area.svg',
  'knowledge/uml/examples/flowchart.svg',
  'knowledge/uml/examples/screen-flow.svg',
  'knowledge/uml/examples/gantt.svg',

  'knowledge/alignment-and-grids/examples/alignment.svg',
  'knowledge/color-context/examples/surrounding-colors.svg',
  'knowledge/ui-layering/examples/layer-comparison.svg',
  'knowledge/ui-layering/examples/layer-order.svg',
  'knowledge/interaction-design/examples/recording-app-layout.svg',
  'knowledge/heading-visual-variables/examples/font-size-16.svg',
  'knowledge/heading-visual-variables/examples/font-size-20.svg',
  'knowledge/heading-visual-variables/examples/font-size-24.svg',
  'knowledge/heading-visual-variables/examples/font-size-28.svg',
  'knowledge/heading-visual-variables/examples/font-size-34.svg',
  'knowledge/heading-visual-variables/examples/font-weight-300.svg',
  'knowledge/heading-visual-variables/examples/font-weight-400.svg',
  'knowledge/heading-visual-variables/examples/font-weight-600.svg',
  'knowledge/heading-visual-variables/examples/font-weight-700.svg',
  'knowledge/heading-visual-variables/examples/letter-spacing-m1.svg',
  'knowledge/heading-visual-variables/examples/letter-spacing-0.svg',
  'knowledge/heading-visual-variables/examples/letter-spacing-2.svg',
  'knowledge/heading-visual-variables/examples/letter-spacing-8.svg',
  'knowledge/heading-visual-variables/examples/line-height-105.svg',
  'knowledge/heading-visual-variables/examples/line-height-12.svg',
  'knowledge/heading-visual-variables/examples/line-height-15.svg',
  'knowledge/heading-visual-variables/examples/line-height-18.svg',
  'knowledge/heading-visual-variables/examples/typeface-gothic.svg',
  'knowledge/heading-visual-variables/examples/typeface-mincho.svg',
  'knowledge/heading-visual-variables/examples/lightness-141414.svg',
  'knowledge/heading-visual-variables/examples/lightness-4a4a4a.svg',
  'knowledge/heading-visual-variables/examples/lightness-767676.svg',
  'knowledge/heading-visual-variables/examples/lightness-a3a3a3.svg',
  'knowledge/heading-visual-variables/examples/hue-1c1c1c.svg',
  'knowledge/heading-visual-variables/examples/hue-1a2744.svg',
  'knowledge/heading-visual-variables/examples/hue-3a1a1a.svg',
  'knowledge/heading-visual-variables/examples/hue-143028.svg',
  'knowledge/heading-visual-variables/examples/saturation-2e2e2e.svg',
  'knowledge/heading-visual-variables/examples/saturation-16325c.svg',
  'knowledge/heading-visual-variables/examples/saturation-0a3a8c.svg',
  'knowledge/heading-visual-variables/examples/alignment-start.svg',
  'knowledge/heading-visual-variables/examples/alignment-middle.svg',
  'knowledge/heading-visual-variables/examples/alignment-end.svg',
  'knowledge/heading-visual-variables/examples/following-gap-8.svg',
  'knowledge/heading-visual-variables/examples/following-gap-18.svg',
  'knowledge/heading-visual-variables/examples/following-gap-32.svg',
  'knowledge/heading-visual-variables/examples/following-gap-56.svg',
  'knowledge/body-text-visual-variables/examples/alignment-end.svg',
  'knowledge/body-text-visual-variables/examples/alignment-middle.svg',
  'knowledge/body-text-visual-variables/examples/alignment-start.svg',
  'knowledge/body-text-visual-variables/examples/font-size-14.svg',
  'knowledge/body-text-visual-variables/examples/font-size-16.svg',
  'knowledge/body-text-visual-variables/examples/font-size-18.svg',
  'knowledge/body-text-visual-variables/examples/font-size-20.svg',
  'knowledge/body-text-visual-variables/examples/font-weight-300.svg',
  'knowledge/body-text-visual-variables/examples/font-weight-400.svg',
  'knowledge/body-text-visual-variables/examples/font-weight-500.svg',
  'knowledge/body-text-visual-variables/examples/font-weight-700.svg',
  'knowledge/body-text-visual-variables/examples/letter-spacing-0.svg',
  'knowledge/body-text-visual-variables/examples/letter-spacing-05.svg',
  'knowledge/body-text-visual-variables/examples/letter-spacing-15.svg',
  'knowledge/body-text-visual-variables/examples/letter-spacing-3.svg',
  'knowledge/body-text-visual-variables/examples/lightness-141414.svg',
  'knowledge/body-text-visual-variables/examples/lightness-4a4a4a.svg',
  'knowledge/body-text-visual-variables/examples/lightness-767676.svg',
  'knowledge/body-text-visual-variables/examples/lightness-a3a3a3.svg',
  'knowledge/body-text-visual-variables/examples/line-height-13.svg',
  'knowledge/body-text-visual-variables/examples/line-height-15.svg',
  'knowledge/body-text-visual-variables/examples/line-height-17.svg',
  'knowledge/body-text-visual-variables/examples/line-height-20.svg',
  'knowledge/body-text-visual-variables/examples/measure-12.svg',
  'knowledge/body-text-visual-variables/examples/measure-18.svg',
  'knowledge/body-text-visual-variables/examples/measure-24.svg',
  'knowledge/body-text-visual-variables/examples/measure-36.svg',
  'knowledge/body-text-visual-variables/examples/paragraph-gap-18.svg',
  'knowledge/body-text-visual-variables/examples/paragraph-gap-32.svg',
  'knowledge/body-text-visual-variables/examples/paragraph-gap-48.svg',
  'knowledge/body-text-visual-variables/examples/paragraph-gap-8.svg',
  'knowledge/body-text-visual-variables/examples/typeface-gothic.svg',
  'knowledge/body-text-visual-variables/examples/typeface-mincho.svg',
  'knowledge/emphasis-figure-visual-variables/examples/count-fill-1a1a1a.svg',
  'knowledge/emphasis-figure-visual-variables/examples/count-fill-1a2744.svg',
  'knowledge/emphasis-figure-visual-variables/examples/count-fill-767676.svg',
  'knowledge/emphasis-figure-visual-variables/examples/count-size-20.svg',
  'knowledge/emphasis-figure-visual-variables/examples/count-size-28.svg',
  'knowledge/emphasis-figure-visual-variables/examples/count-size-36.svg',
  'knowledge/emphasis-figure-visual-variables/examples/count-size-48.svg',
  'knowledge/emphasis-figure-visual-variables/examples/count-weight-400.svg',
  'knowledge/emphasis-figure-visual-variables/examples/count-weight-600.svg',
  'knowledge/emphasis-figure-visual-variables/examples/count-weight-700.svg',
  'knowledge/emphasis-figure-visual-variables/examples/mark-size-16.svg',
  'knowledge/emphasis-figure-visual-variables/examples/mark-size-28.svg',
  'knowledge/emphasis-figure-visual-variables/examples/mark-size-40.svg',
  'knowledge/status-visual-variables/examples/fill-1a1a1a.svg',
  'knowledge/status-visual-variables/examples/fill-1a4a32.svg',
  'knowledge/status-visual-variables/examples/fill-8a3a1a.svg',
  'knowledge/status-visual-variables/examples/weight-400.svg',
  'knowledge/status-visual-variables/examples/weight-600.svg',
  'knowledge/status-visual-variables/examples/weight-700.svg',
  'knowledge/button-visual-variables/examples/fill-1a1a1a.svg',
  'knowledge/button-visual-variables/examples/fill-3a3a3a.svg',
  'knowledge/button-visual-variables/examples/fill-5c5c5c.svg',
  'knowledge/button-visual-variables/examples/pad-18.svg',
  'knowledge/button-visual-variables/examples/pad-32.svg',
  'knowledge/button-visual-variables/examples/pad-8.svg',
  'knowledge/button-visual-variables/examples/radius-0.svg',
  'knowledge/button-visual-variables/examples/radius-20.svg',
  'knowledge/button-visual-variables/examples/radius-8.svg',
  'knowledge/button-visual-variables/examples/weight-400.svg',
  'knowledge/button-visual-variables/examples/weight-600.svg',
  'knowledge/button-visual-variables/examples/weight-700.svg',
  'knowledge/list-table-visual-variables/examples/row-gap-13.svg',
  'knowledge/list-table-visual-variables/examples/row-gap-18.svg',
  'knowledge/list-table-visual-variables/examples/row-gap-24.svg',
  'knowledge/list-table-visual-variables/examples/row-size-14.svg',
  'knowledge/list-table-visual-variables/examples/row-size-16.svg',
  'knowledge/list-table-visual-variables/examples/row-size-18.svg',
  'knowledge/grouping-separator-visual-variables/examples/card-pad-16.svg',
  'knowledge/grouping-separator-visual-variables/examples/card-pad-28.svg',
  'knowledge/grouping-separator-visual-variables/examples/card-pad-8.svg',
  'knowledge/grouping-separator-visual-variables/examples/gap-18.svg',
  'knowledge/grouping-separator-visual-variables/examples/gap-36.svg',
  'knowledge/grouping-separator-visual-variables/examples/gap-8.svg',
  'knowledge/grouping-separator-visual-variables/examples/rule-1.svg',
  'knowledge/grouping-separator-visual-variables/examples/rule-2.svg',
  'knowledge/grouping-separator-visual-variables/examples/rule-4.svg',
]);
const imageFiles = new Set(figureFiles);
const escape = (value: string) => value.replace(/[&<>"']/g,
  character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!);

export function approvedImage(href: string, sourceFile: string, raw: string, alt: string) {
  const prefix = `![${alt}](`;
  const local = href.replace(/^\.\//, '');
  if (!raw.startsWith(prefix) || !alt.trim() || !/^[a-z0-9][a-z0-9./-]*\.svg$/.test(local)
    || local.split('/').some(segment => segment === '..' || segment === '.')) {
    throw new Error(`unsupported image syntax or source: ${href}`);
  }
  const target = path.posix.join(path.posix.dirname(sourceFile), local);
  if (!imageFiles.has(target)) throw new Error(`unsupported image is not reviewed for publication: ${target}`);
  return target;
}

export function renderImage(href: string, sourceFile: string, outFile: string, raw: string, alt: string, title?: string | null) {
  const target = approvedImage(href, sourceFile, raw, alt);
  const relative = path.posix.relative(path.posix.dirname(outFile), target);
  return `<img src="${escape(relative)}" alt="${escape(alt)}"${title ? ` title="${escape(title)}"` : ''}>`;
}

const elementNames = new Set(['svg', 'g', 'title', 'desc', 'rect', 'line', 'path', 'circle', 'ellipse',
  'polyline', 'polygon', 'text', 'tspan']);
const attributeNames = new Set(['xmlns', 'width', 'height', 'viewBox', 'role', 'aria-labelledby', 'id',
  'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'points', 'd', 'fill', 'stroke',
  'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'font-family', 'font-size',
  'font-weight', 'text-anchor', 'dominant-baseline', 'letter-spacing', 'transform', 'opacity', 'fill-opacity', 'stroke-opacity']);

interface SvgElement {
  name: string;
  attributes: ReadonlyMap<string, string>;
  children: SvgElement[];
  text: string;
}

function invalidSvg(file: string): never {
  throw new Error(`Unsupported or malformed static SVG: ${file}`);
}

export function validateFigure(file: string, bytes: Buffer) {
  if (!imageFiles.has(file)) invalidSvg(file);
  parseStaticSvg(file, bytes);
}

export function parseStaticSvg(file: string, bytes: Buffer): SvgElement {
  const fail = (): never => invalidSvg(file);
  const decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/u.test(decoded)) fail();
  const text = decoded.replace(/^<\?xml version="1\.0"(?: encoding="UTF-8")?\?>\s*/, '');
  const stack: SvgElement[] = [];
  let cursor = 0;
  let root: SvgElement | undefined;
  for (const match of text.matchAll(/<([^<>]*)>/g)) {
    const between = text.slice(cursor, match.index);
    const parent = stack.at(-1);
    if (between.includes('<') || between.includes('>')
      || (between.trim() && !['title', 'desc', 'text', 'tspan'].includes(parent?.name ?? ''))
      || /&(?!(?:amp|lt|gt|quot|apos);)/.test(between)) fail();
    if (parent) {
      parent.text += between.replace(/&(?:amp|lt|gt|quot|apos);/g, entity =>
        ({ '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'" })[entity] ?? entity);
    }
    const tag = match[1]!;
    const closing = tag.match(/^\/([a-z]+)\s*$/);
    if (closing) {
      if (stack.pop()?.name !== closing[1]) fail();
    } else {
      const opening = tag.match(/^([a-z]+)([\s\S]*?)(\/?)$/);
      if (!opening || !elementNames.has(opening[1]!)) fail();
      const name = opening![1]!;
      const attributes = new Map<string, string>();
      let remainder = opening![2]!;
      while (remainder.trim()) {
        const attribute = remainder.match(/^\s+([a-zA-Z][a-zA-Z0-9-]*)=(?:"([^"<>]*)"|'([^'<>]*)')/);
        if (!attribute || !attributeNames.has(attribute[1]!) || attributes.has(attribute[1]!)) fail();
        const value = attribute![2] ?? attribute![3]!;
        // Tab and newlines may wrap a long path. Other controls stay rejected, with URLs.
        if (/[&\\\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value) || /url\s*\(|https?:|javascript:|data:/i.test(value)
          && !(attribute![1] === 'xmlns' && value === 'http://www.w3.org/2000/svg')) fail();
        attributes.set(attribute![1]!, value);
        remainder = remainder.slice(attribute![0].length);
      }
      const element = { name, attributes, children: [], text: '' };
      if (!parent) {
        if (name !== 'svg' || root || attributes.get('xmlns') !== 'http://www.w3.org/2000/svg') fail();
        const positive = (value: string | undefined) => !!value && /^\d+(?:\.\d+)?(?:px)?$/.test(value) && parseFloat(value) > 0;
        const viewBox = attributes.get('viewBox')?.trim().split(/[\s,]+/).map(Number);
        const dimensions = positive(attributes.get('width')) && positive(attributes.get('height'));
        if (!dimensions && !(viewBox?.length === 4 && viewBox.every(Number.isFinite) && viewBox[2]! > 0 && viewBox[3]! > 0)) fail();
        root = element;
      } else {
        if (name === 'svg') fail();
        parent.children.push(element);
      }
      if (!opening![3]) stack.push(element);
    }
    cursor = match.index! + match[0].length;
  }
  if (!root || stack.length || text.slice(cursor).trim()) return fail();
  return root;
}
