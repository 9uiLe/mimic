import path from 'node:path';
import { pageFontHead } from './pages-fonts.ts';

export const conceptIds = Object.freeze([
  'ecological-interface-design', 'external-representations', 'conceptual-models', 'grouping', 'visual-hierarchy',
  'lightness-and-luminance', 'color-contrast', 'design-tokens', 'ai-slop', 'aesthetic-and-minimalist-design',
  'typography', 'layout-spacing', 'alignment-and-grids', 'color-context', 'ui-layering',
  'human-centered-design', 'user-journeys', 'information-architecture',
  'interaction-design', 'system-status-visibility', 'error-recovery', 'design-systems', 'usability-testing',
  'scenario-based-design', 'goal-directed-design', 'reflective-conversation', 'sketches-and-prototypes', 'visual-style',
  'double-diamond', 'user-research', 'user-needs', 'user-stories', 'heart-framework',
  'ios-branding', 'liquid-glass', 'app-icons', 'functional-icons', 'edge-to-edge',
  'c4-model', 'uml', 'data-flow-diagrams', 'entity-relationship-diagrams', 'statistical-charts', 'visual-encoding',
  'mental-models', 'cognitive-load', 'multimedia-learning', 'explanation-design',
  'heading-visual-variables',
  'body-text-visual-variables', 'emphasis-figure-visual-variables', 'status-visual-variables',
  'button-visual-variables', 'list-table-visual-variables', 'grouping-separator-visual-variables',
]);
export const conceptFiles = Object.freeze(conceptIds.flatMap(id => [
  `knowledge/${id}/KNOWLEDGE.md`, `knowledge/${id}/references/sources.md`,
]));
export const exampleFiles = Object.freeze([
  'knowledge/c4-model/examples/visual-guide.md',
  'knowledge/uml/examples/visual-guide.md',
  'knowledge/data-flow-diagrams/examples/visual-guide.md',
  'knowledge/entity-relationship-diagrams/examples/visual-guide.md',
  'knowledge/statistical-charts/examples/visual-guide.md',
  'knowledge/uml/examples/development-flows.md',

  'knowledge/external-representations/examples/temperature.md',
  'knowledge/grouping/examples/schedule.md',
  'knowledge/visual-hierarchy/examples/schedule.md',
  'knowledge/design-tokens/examples/color-presentation.md',
  'knowledge/ai-slop/examples/ui-decisions.md',
  'knowledge/typography/examples/mixed-ui-copy.md',
  'knowledge/layout-spacing/examples/component-spacing.md',
  'knowledge/alignment-and-grids/examples/alignment.md',
  'knowledge/color-context/examples/surrounding-colors.md',
  'knowledge/ui-layering/examples/overlap.md',
  'knowledge/ui-layering/examples/layer-order.md',
  'knowledge/interaction-design/examples/recording-app.md',
  'knowledge/goal-directed-design/examples/reading-notes.md',
  'knowledge/visual-style/examples/style-rationale.md',
  'knowledge/ios-branding/examples/library.md',
  'knowledge/liquid-glass/examples/library-layers.md',
  'knowledge/c4-model/examples/order-system.md',
  'knowledge/uml/examples/order-lifecycle.md',
  'knowledge/data-flow-diagrams/examples/order-data.md',
  'knowledge/entity-relationship-diagrams/examples/orders.md',
  'knowledge/statistical-charts/examples/performance.md',
  'knowledge/explanation-design/examples/synchronization.md',
  'knowledge/mental-models/examples/synchronization.md',
  'knowledge/heading-visual-variables/examples/specimens.md',
  'knowledge/body-text-visual-variables/examples/specimens.md',
  'knowledge/emphasis-figure-visual-variables/examples/specimens.md',
  'knowledge/status-visual-variables/examples/specimens.md',
  'knowledge/button-visual-variables/examples/specimens.md',
  'knowledge/list-table-visual-variables/examples/specimens.md',
  'knowledge/grouping-separator-visual-variables/examples/specimens.md',
]);
const agentSources = ['agent/README.md', 'agent/blank-slate.md', 'agent/screen-composition.md', 'agent/symptoms.md', 'agent/saving-example.md'];
export const additionalSources = Object.freeze([
  ...agentSources,
  'knowledge/README.md', 'topics/color.md', 'topics/ai-slop.md', 'topics/product-ui-design.md',
  'topics/scenario-to-screen.md', 'topics/product-design.md', 'topics/development-diagrams.md',
  'topics/system-understanding.md',
]);
export const readerViews: Readonly<Record<string, string>> = Object.freeze(Object.fromEntries([
  ['knowledge/README.md', 'index.html'],
  ['agent/README.md', 'agent/index.html'],
  ...agentSources.slice(1).map(file => [file, file.replace(/\.md$/, '.html')]),
  ['guideline/README.md', 'guideline/index.html'],
  ['guideline/design-system.md', 'guideline/design-system.html'],
  ['relations/README.md', 'relations/index.html'],
  ['topics/decision-material-selection.md', 'topics/decision-material-selection.html'],
  ...[...conceptFiles, ...exampleFiles, 'topics/color.md', 'topics/ai-slop.md', 'topics/product-ui-design.md',
    'topics/scenario-to-screen.md', 'topics/product-design.md', 'topics/development-diagrams.md',
    'topics/system-understanding.md'].map(file => [
    file, file.endsWith('/KNOWLEDGE.md') ? file.replace(/KNOWLEDGE\.md$/, 'index.html') : file.replace(/\.md$/, '.html'),
  ]),
]));
export const escapeHtml = (value: string) => value.replace(/[&<>"']/g,
  character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!);

export function renderTopicGuides() {
  const guides = [
    ['agent/index.html', 'MimicでUIを改善する',
      '操作しづらいと感じた場面から、原因を調べ、改善を適用して確かめる。'],
    ['topics/product-design.html', 'プロダクトデザインの進め方と定義',
      '設計の流れ、必要な情報、目的・要求・評価の違いから読む。'],
    ['topics/scenario-to-screen.html', 'シナリオから機能と画面構成を考える',
      '活動・要求・機能候補・画面構成と、表して考え直す過程を読み分ける。'],
    ['topics/product-ui-design.html', 'プロダクト全体のUI設計',
      '利用者の目的から、情報構造・画面・操作・確かめ方まで読む。'],
    ['topics/decision-material-selection.html', '判断材料の選定',
      '判断に使う情報の内容と、まとまり・強調・詳細の見せ方を考える。'],
    ['topics/system-understanding.html', 'システムを理解するための情報提示',
      'メンタルモデルの形成と、説明の内容・量・形式を関係付けて読む。'],
    ['topics/development-diagrams.html', '開発資料の図とグラフを選ぶ',
      '構造・処理・状態・データ・計測の問いから、図の使い所と作成の要点を読む。'],
    ['topics/color.html', '色の知識',
      '明るさ、前景と背景、強調、周囲による見え方から読む。'],
    ['topics/ai-slop.html', 'AI Slopに関する知識',
      'UIの不要な要素や画一的な見た目を、関連する知識から考える。'],
  ] as const;
  return guides.map(([href, title, description]) => `<li><a href="${escapeHtml(href)}">${escapeHtml(title)}</a>`
    + `<p class="type-supporting">${escapeHtml(description)}</p></li>`).join('\n');
}

export function readerHref(href: string, sourceFile: string, outFile: string, views: Readonly<Record<string, string>>) {
  if (/^[a-z][a-z\d+.-]*:/i.test(href) || href.startsWith('#')) return href;
  const [, pathname = '', suffix = ''] = href.match(/^([^?#]*)(.*)$/s)!;
  const target = path.posix.normalize(path.posix.join(path.posix.dirname(sourceFile), decodeURI(pathname)));
  const destination = views[target] ?? target;
  const relative = path.posix.relative(path.posix.dirname(outFile), destination);
  return relative + (pathname.endsWith('/') && !views[target] ? '/' : '') + suffix;
}

export function renderCatalog(index: string, entries: ReadonlyMap<string, string>, stylesheet: string, pagesAssets = false) {
  const rows = index.split('\n').filter(line => /^\| `[^`]+` \|/.test(line));
  const listedIds = rows.map(row => row.split('|')[1]!.trim().replaceAll('`', ''));
  if (JSON.stringify(listedIds) !== JSON.stringify(conceptIds)) throw new Error('Catalog must describe every reviewed concept, in index order');
  const items = rows.map(row => {
    const columns = row.split('|').slice(1, -1).map(column => column.trim());
    const id = columns[0]!.replaceAll('`', '');
    const source = entries.get(id);
    if (!source) throw new Error(`Catalog source missing: ${id}`);
    const title = source.match(/^title: (.+)$/m)?.[1];
    const version = source.match(/^version: "?([^"\n]+)"?$/m)?.[1];
    if (!title || !version) throw new Error(`Catalog metadata missing: ${id}`);
    return `<li><h3><a href="knowledge/${id}/">${escapeHtml(title)}</a></h3>`
      + `<p>${escapeHtml(columns[2]!)}</p><p class="meta">v${escapeHtml(version)}</p></li>`;
  }).join('\n');
  return `<!doctype html>
<html lang="ja" id="top"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${pageFontHead('index.html', pagesAssets)}
<title>Mimic — デザインの知識</title><style>\n${stylesheet}\n</style></head><body>
<a class="skip" href="#content">本文へ</a>
<header><div class="topline"><a class="brand" href="index.html">Mimic</a><div class="toplinks">
<a href="graph/">関係グラフ</a><a href="guideline/">利用ガイド</a></div></div>
<div class="hero"><h1>デザインの知識</h1><p>デジタルUIの概念・思想・哲学を、定義と背景、関連する考え方、出典から読む。</p></div></header>
<main id="content" class="catalog" tabindex="-1"><section aria-labelledby="concepts"><h2 id="concepts">概念から読む</h2>
<ul class="concept-list">${items}</ul></section>
<section class="topic-list" aria-labelledby="topics"><h2 id="topics">複数の概念から読む</h2>
<ul>${renderTopicGuides()}</ul></section></main>
<footer><div><a href="knowledge/README.md">知識の索引のMarkdown</a> · <a href="guideline/">利用ガイド</a></div></footer>
</body></html>\n`;
}
