import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { access, lstat, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, test } from 'bun:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildPages } from '../scripts/build-pages.ts';
import { conceptIds } from '../scripts/pages-catalog.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { marked } = await import(process.env.MARKED_MODULE ? pathToFileURL(path.resolve(process.env.MARKED_MODULE)).href : 'marked') as typeof import('marked');
const fontRoot = 'assets/fonts/gen-interface-jp/0.8.0';
const expectedFontFiles = ['400.css', '600.css', 'OFL.txt',
  ...['400', '600'].flatMap(weight => Array.from({ length: 128 }, (_, index) =>
    `w/normal/${weight}/${String(index).padStart(3, '0')}.woff2`)),
].map(file => `${fontRoot}/${file}`);
const expectedFiles = [
  'knowledge/c4-model/examples/c4-context.svg', 'knowledge/c4-model/examples/c4-container.svg',
  'knowledge/c4-model/examples/c4-component.svg', 'knowledge/c4-model/examples/c4-code.svg',
  'knowledge/c4-model/examples/c4-deployment.svg', 'knowledge/c4-model/examples/c4-dynamic.svg',
  'knowledge/uml/examples/uml-use-case.svg', 'knowledge/uml/examples/uml-class.svg',
  'knowledge/uml/examples/uml-component.svg', 'knowledge/uml/examples/uml-deployment.svg',
  'knowledge/uml/examples/uml-sequence.svg', 'knowledge/uml/examples/uml-activity.svg',
  'knowledge/uml/examples/uml-state.svg', 'knowledge/data-flow-diagrams/examples/dfd-context.svg',
  'knowledge/data-flow-diagrams/examples/dfd-logical.svg', 'knowledge/data-flow-diagrams/examples/dfd-physical.svg',
  'knowledge/data-flow-diagrams/examples/dfd-trust-boundary.svg', 'knowledge/entity-relationship-diagrams/examples/er-conceptual.svg',
  'knowledge/entity-relationship-diagrams/examples/er-logical.svg', 'knowledge/entity-relationship-diagrams/examples/er-physical.svg',
  'knowledge/statistical-charts/examples/chart-line.svg', 'knowledge/statistical-charts/examples/chart-bar.svg',
  'knowledge/statistical-charts/examples/chart-histogram.svg', 'knowledge/statistical-charts/examples/chart-boxplot.svg',
  'knowledge/statistical-charts/examples/chart-scatter.svg', 'knowledge/statistical-charts/examples/chart-heatmap.svg',
  'knowledge/statistical-charts/examples/chart-stacked-bar.svg', 'knowledge/statistical-charts/examples/chart-stacked-area.svg',
  'knowledge/uml/examples/flowchart.svg', 'knowledge/uml/examples/screen-flow.svg',
  'knowledge/uml/examples/gantt.svg', 'knowledge/c4-model/examples/visual-guide.md', 'knowledge/c4-model/examples/visual-guide.html',
  'knowledge/uml/examples/visual-guide.md', 'knowledge/uml/examples/visual-guide.html',
  'knowledge/data-flow-diagrams/examples/visual-guide.md', 'knowledge/data-flow-diagrams/examples/visual-guide.html',
  'knowledge/entity-relationship-diagrams/examples/visual-guide.md', 'knowledge/entity-relationship-diagrams/examples/visual-guide.html',
  'knowledge/statistical-charts/examples/visual-guide.md', 'knowledge/statistical-charts/examples/visual-guide.html',
  'knowledge/uml/examples/development-flows.md', 'knowledge/uml/examples/development-flows.html',

  '.nojekyll',
  ...expectedFontFiles,
  'guideline/README.md', 'guideline/index.html',
  'index.html', 'graph/index.html', 'relations/index.html', 'relations/README.md', 'relations/graph.json', 'relations/vocabulary.json',
  'web/graph.js', 'web/graph.css', 'web/reading.js', 'web/reading.css', 'web/tokens.css', 'design/tokens.json', 'guideline/design-system.md', 'guideline/design-system.html',
  'knowledge/conceptual-models/KNOWLEDGE.md', 'knowledge/conceptual-models/references/sources.md',
  'knowledge/decision-material-selection.md', 'knowledge/ecological-interface-design/KNOWLEDGE.md',
  'knowledge/ecological-interface-design/references/sources.md', 'knowledge/external-representations/KNOWLEDGE.md',
  'knowledge/external-representations/examples/temperature.md', 'knowledge/external-representations/references/sources.md',
  'knowledge/grouping.md', 'knowledge/grouping/KNOWLEDGE.md',
  'knowledge/grouping/examples/schedule.md', 'knowledge/grouping/references/sources.md',
  'knowledge/visual-hierarchy.md', 'knowledge/visual-hierarchy/KNOWLEDGE.md',
  'knowledge/visual-hierarchy/examples/schedule.md', 'knowledge/visual-hierarchy/references/sources.md',
  'prototypes/decision-material-selection/index.html', 'topics/decision-material-selection.md',
  'topics/decision-material-selection.html', 'knowledge/README.md',
  'knowledge/ai-slop/KNOWLEDGE.md', 'knowledge/ai-slop/index.html', 'knowledge/ai-slop/references/sources.md', 'knowledge/ai-slop/references/sources.html',
  'knowledge/ai-slop/examples/ui-decisions.md', 'knowledge/ai-slop/examples/ui-decisions.html',
  'knowledge/aesthetic-and-minimalist-design/KNOWLEDGE.md', 'knowledge/aesthetic-and-minimalist-design/index.html',
  'knowledge/aesthetic-and-minimalist-design/references/sources.md', 'knowledge/aesthetic-and-minimalist-design/references/sources.html',
  'knowledge/color-contrast/KNOWLEDGE.md', 'knowledge/color-contrast/index.html', 'knowledge/color-contrast/references/sources.md', 'knowledge/color-contrast/references/sources.html',
  'knowledge/lightness-and-luminance/KNOWLEDGE.md', 'knowledge/lightness-and-luminance/index.html',
  'knowledge/lightness-and-luminance/references/sources.md', 'knowledge/lightness-and-luminance/references/sources.html', 'knowledge/design-tokens/KNOWLEDGE.md', 'knowledge/design-tokens/index.html',
  'knowledge/design-tokens/references/sources.md', 'knowledge/design-tokens/references/sources.html',
  'knowledge/design-tokens/examples/color-presentation.md', 'knowledge/design-tokens/examples/color-presentation.html',
  'knowledge/conceptual-models/index.html', 'knowledge/conceptual-models/references/sources.html',
  'knowledge/ecological-interface-design/index.html', 'knowledge/ecological-interface-design/references/sources.html',
  'knowledge/external-representations/index.html', 'knowledge/external-representations/references/sources.html', 'knowledge/external-representations/examples/temperature.html',
  'knowledge/grouping/index.html', 'knowledge/grouping/references/sources.html', 'knowledge/grouping/examples/schedule.html',
  'knowledge/visual-hierarchy/index.html', 'knowledge/visual-hierarchy/references/sources.html', 'knowledge/visual-hierarchy/examples/schedule.html',
  'topics/color.md', 'topics/color.html', 'topics/ai-slop.md', 'topics/ai-slop.html', 'knowledge/typography/KNOWLEDGE.md', 'knowledge/typography/index.html',
  'knowledge/typography/references/sources.md', 'knowledge/typography/references/sources.html', 'knowledge/typography/examples/mixed-ui-copy.md', 'knowledge/typography/examples/mixed-ui-copy.html',
  'knowledge/layout-spacing/KNOWLEDGE.md', 'knowledge/layout-spacing/index.html', 'knowledge/layout-spacing/references/sources.md', 'knowledge/layout-spacing/references/sources.html',
  'knowledge/layout-spacing/examples/component-spacing.md', 'knowledge/layout-spacing/examples/component-spacing.html',
  'knowledge/alignment-and-grids/KNOWLEDGE.md', 'knowledge/alignment-and-grids/index.html',
  'knowledge/alignment-and-grids/references/sources.md', 'knowledge/alignment-and-grids/references/sources.html',
  'knowledge/alignment-and-grids/examples/alignment.md', 'knowledge/alignment-and-grids/examples/alignment.html', 'knowledge/alignment-and-grids/examples/alignment.svg',
  'knowledge/color-context/KNOWLEDGE.md', 'knowledge/color-context/index.html', 'knowledge/color-context/references/sources.md', 'knowledge/color-context/references/sources.html',
  'knowledge/color-context/examples/surrounding-colors.md', 'knowledge/color-context/examples/surrounding-colors.html', 'knowledge/color-context/examples/surrounding-colors.svg',
  'knowledge/ui-layering/KNOWLEDGE.md', 'knowledge/ui-layering/index.html', 'knowledge/ui-layering/references/sources.md', 'knowledge/ui-layering/references/sources.html',
  'knowledge/ui-layering/examples/overlap.md', 'knowledge/ui-layering/examples/overlap.html', 'knowledge/ui-layering/examples/layer-order.md', 'knowledge/ui-layering/examples/layer-order.html',
  'knowledge/ui-layering/examples/layer-comparison.svg', 'knowledge/ui-layering/examples/layer-order.svg', 'knowledge/human-centered-design/KNOWLEDGE.md', 'knowledge/human-centered-design/index.html',
  'knowledge/human-centered-design/references/sources.md', 'knowledge/human-centered-design/references/sources.html', 'knowledge/user-journeys/KNOWLEDGE.md', 'knowledge/user-journeys/index.html',
  'knowledge/user-journeys/references/sources.md', 'knowledge/user-journeys/references/sources.html',
  'knowledge/information-architecture/KNOWLEDGE.md', 'knowledge/information-architecture/index.html',
  'knowledge/information-architecture/references/sources.md', 'knowledge/information-architecture/references/sources.html',
  'knowledge/interaction-design/KNOWLEDGE.md', 'knowledge/interaction-design/index.html', 'knowledge/interaction-design/references/sources.md', 'knowledge/interaction-design/references/sources.html',
  'knowledge/interaction-design/examples/recording-app.md', 'knowledge/interaction-design/examples/recording-app.html', 'knowledge/interaction-design/examples/recording-app-layout.svg',
  'knowledge/design-systems/KNOWLEDGE.md', 'knowledge/design-systems/index.html', 'knowledge/design-systems/references/sources.md', 'knowledge/design-systems/references/sources.html',
  'knowledge/usability-testing/KNOWLEDGE.md', 'knowledge/usability-testing/index.html', 'knowledge/usability-testing/references/sources.md', 'knowledge/usability-testing/references/sources.html',
  'topics/product-ui-design.md', 'topics/product-ui-design.html', 'knowledge/scenario-based-design/KNOWLEDGE.md', 'knowledge/scenario-based-design/index.html',
  'knowledge/scenario-based-design/references/sources.md', 'knowledge/scenario-based-design/references/sources.html',
  'knowledge/goal-directed-design/KNOWLEDGE.md', 'knowledge/goal-directed-design/index.html',
  'knowledge/goal-directed-design/references/sources.md', 'knowledge/goal-directed-design/references/sources.html',
  'knowledge/reflective-conversation/KNOWLEDGE.md', 'knowledge/reflective-conversation/index.html',
  'knowledge/reflective-conversation/references/sources.md', 'knowledge/reflective-conversation/references/sources.html',
  'knowledge/sketches-and-prototypes/KNOWLEDGE.md', 'knowledge/sketches-and-prototypes/index.html',
  'knowledge/sketches-and-prototypes/references/sources.md', 'knowledge/sketches-and-prototypes/references/sources.html',
  'knowledge/goal-directed-design/examples/reading-notes.md', 'knowledge/goal-directed-design/examples/reading-notes.html', 'topics/scenario-to-screen.md', 'topics/scenario-to-screen.html',
  'knowledge/visual-style/KNOWLEDGE.md', 'knowledge/visual-style/index.html', 'knowledge/visual-style/references/sources.md', 'knowledge/visual-style/references/sources.html',
  'knowledge/visual-style/examples/style-rationale.md', 'knowledge/visual-style/examples/style-rationale.html', 'topics/product-design.md', 'topics/product-design.html',
  'knowledge/double-diamond/KNOWLEDGE.md', 'knowledge/double-diamond/index.html', 'knowledge/double-diamond/references/sources.md', 'knowledge/double-diamond/references/sources.html',
  'knowledge/user-research/KNOWLEDGE.md', 'knowledge/user-research/index.html', 'knowledge/user-research/references/sources.md', 'knowledge/user-research/references/sources.html',
  'knowledge/user-needs/KNOWLEDGE.md', 'knowledge/user-needs/index.html', 'knowledge/user-needs/references/sources.md', 'knowledge/user-needs/references/sources.html',
  'knowledge/user-stories/KNOWLEDGE.md', 'knowledge/user-stories/index.html', 'knowledge/user-stories/references/sources.md', 'knowledge/user-stories/references/sources.html',
  'knowledge/heart-framework/KNOWLEDGE.md', 'knowledge/heart-framework/index.html', 'knowledge/heart-framework/references/sources.md', 'knowledge/heart-framework/references/sources.html',
  'knowledge/ios-branding/KNOWLEDGE.md', 'knowledge/ios-branding/index.html', 'knowledge/ios-branding/references/sources.md', 'knowledge/ios-branding/references/sources.html',
  'knowledge/ios-branding/examples/library.md', 'knowledge/ios-branding/examples/library.html', 'knowledge/liquid-glass/KNOWLEDGE.md', 'knowledge/liquid-glass/index.html',
  'knowledge/liquid-glass/references/sources.md', 'knowledge/liquid-glass/references/sources.html',
  'knowledge/liquid-glass/examples/library-layers.md', 'knowledge/liquid-glass/examples/library-layers.html', 'knowledge/app-icons/KNOWLEDGE.md', 'knowledge/app-icons/index.html',
  'knowledge/app-icons/references/sources.md', 'knowledge/app-icons/references/sources.html', 'knowledge/functional-icons/KNOWLEDGE.md', 'knowledge/functional-icons/index.html',
  'knowledge/functional-icons/references/sources.md', 'knowledge/functional-icons/references/sources.html', 'knowledge/edge-to-edge/KNOWLEDGE.md', 'knowledge/edge-to-edge/index.html',
  'knowledge/edge-to-edge/references/sources.md', 'knowledge/edge-to-edge/references/sources.html', 'knowledge/c4-model/KNOWLEDGE.md', 'knowledge/c4-model/index.html',
  'knowledge/c4-model/references/sources.md', 'knowledge/c4-model/references/sources.html', 'knowledge/c4-model/examples/order-system.md', 'knowledge/c4-model/examples/order-system.html',
  'knowledge/uml/KNOWLEDGE.md', 'knowledge/uml/index.html', 'knowledge/uml/references/sources.md', 'knowledge/uml/references/sources.html',
  'knowledge/uml/examples/order-lifecycle.md', 'knowledge/uml/examples/order-lifecycle.html', 'knowledge/data-flow-diagrams/KNOWLEDGE.md', 'knowledge/data-flow-diagrams/index.html',
  'knowledge/data-flow-diagrams/references/sources.md', 'knowledge/data-flow-diagrams/references/sources.html',
  'knowledge/data-flow-diagrams/examples/order-data.md', 'knowledge/data-flow-diagrams/examples/order-data.html',
  'knowledge/entity-relationship-diagrams/KNOWLEDGE.md', 'knowledge/entity-relationship-diagrams/index.html',
  'knowledge/entity-relationship-diagrams/references/sources.md', 'knowledge/entity-relationship-diagrams/references/sources.html',
  'knowledge/entity-relationship-diagrams/examples/orders.md', 'knowledge/entity-relationship-diagrams/examples/orders.html',
  'knowledge/statistical-charts/KNOWLEDGE.md', 'knowledge/statistical-charts/index.html', 'knowledge/statistical-charts/references/sources.md', 'knowledge/statistical-charts/references/sources.html',
  'knowledge/statistical-charts/examples/performance.md', 'knowledge/statistical-charts/examples/performance.html', 'knowledge/visual-encoding/KNOWLEDGE.md', 'knowledge/visual-encoding/index.html',
  'knowledge/visual-encoding/references/sources.md', 'knowledge/visual-encoding/references/sources.html', 'topics/development-diagrams.md', 'topics/development-diagrams.html',
  'knowledge/mental-models/KNOWLEDGE.md', 'knowledge/mental-models/index.html', 'knowledge/mental-models/references/sources.md', 'knowledge/mental-models/references/sources.html',
  'knowledge/cognitive-load/KNOWLEDGE.md', 'knowledge/cognitive-load/index.html', 'knowledge/cognitive-load/references/sources.md', 'knowledge/cognitive-load/references/sources.html',
  'knowledge/multimedia-learning/KNOWLEDGE.md', 'knowledge/multimedia-learning/index.html',
  'knowledge/multimedia-learning/references/sources.md', 'knowledge/multimedia-learning/references/sources.html',
  'knowledge/explanation-design/KNOWLEDGE.md', 'knowledge/explanation-design/index.html', 'knowledge/explanation-design/references/sources.md', 'knowledge/explanation-design/references/sources.html',
  'knowledge/mental-models/examples/synchronization.md', 'knowledge/mental-models/examples/synchronization.html',
  'knowledge/explanation-design/examples/synchronization.md', 'knowledge/explanation-design/examples/synchronization.html',
  'knowledge/heading-visual-variables/KNOWLEDGE.md', 'knowledge/heading-visual-variables/index.html',
  'knowledge/heading-visual-variables/references/sources.md', 'knowledge/heading-visual-variables/references/sources.html',
  'knowledge/heading-visual-variables/examples/specimens.md', 'knowledge/heading-visual-variables/examples/specimens.html',
  'knowledge/body-text-visual-variables/KNOWLEDGE.md', 'knowledge/body-text-visual-variables/index.html',
  'knowledge/body-text-visual-variables/references/sources.md', 'knowledge/body-text-visual-variables/references/sources.html',
  'knowledge/body-text-visual-variables/examples/specimens.md', 'knowledge/body-text-visual-variables/examples/specimens.html',
  'knowledge/emphasis-figure-visual-variables/KNOWLEDGE.md', 'knowledge/emphasis-figure-visual-variables/index.html',
  'knowledge/emphasis-figure-visual-variables/references/sources.md', 'knowledge/emphasis-figure-visual-variables/references/sources.html',
  'knowledge/emphasis-figure-visual-variables/examples/specimens.md', 'knowledge/emphasis-figure-visual-variables/examples/specimens.html',
  'knowledge/status-visual-variables/KNOWLEDGE.md', 'knowledge/status-visual-variables/index.html',
  'knowledge/status-visual-variables/references/sources.md', 'knowledge/status-visual-variables/references/sources.html',
  'knowledge/status-visual-variables/examples/specimens.md', 'knowledge/status-visual-variables/examples/specimens.html',
  'knowledge/button-visual-variables/KNOWLEDGE.md', 'knowledge/button-visual-variables/index.html',
  'knowledge/button-visual-variables/references/sources.md', 'knowledge/button-visual-variables/references/sources.html',
  'knowledge/button-visual-variables/examples/specimens.md', 'knowledge/button-visual-variables/examples/specimens.html',
  'knowledge/list-table-visual-variables/KNOWLEDGE.md', 'knowledge/list-table-visual-variables/index.html',
  'knowledge/list-table-visual-variables/references/sources.md', 'knowledge/list-table-visual-variables/references/sources.html',
  'knowledge/list-table-visual-variables/examples/specimens.md', 'knowledge/list-table-visual-variables/examples/specimens.html',
  'knowledge/grouping-separator-visual-variables/KNOWLEDGE.md', 'knowledge/grouping-separator-visual-variables/index.html',
  'knowledge/grouping-separator-visual-variables/references/sources.md', 'knowledge/grouping-separator-visual-variables/references/sources.html',
  'knowledge/grouping-separator-visual-variables/examples/specimens.md', 'knowledge/grouping-separator-visual-variables/examples/specimens.html',
  'knowledge/heading-visual-variables/examples/font-size-16.svg', 'knowledge/heading-visual-variables/examples/font-size-20.svg',
  'knowledge/heading-visual-variables/examples/font-size-24.svg', 'knowledge/heading-visual-variables/examples/font-size-28.svg',
  'knowledge/heading-visual-variables/examples/font-size-34.svg', 'knowledge/heading-visual-variables/examples/font-weight-300.svg',
  'knowledge/heading-visual-variables/examples/font-weight-400.svg', 'knowledge/heading-visual-variables/examples/font-weight-600.svg',
  'knowledge/heading-visual-variables/examples/font-weight-700.svg', 'knowledge/heading-visual-variables/examples/letter-spacing-m1.svg',
  'knowledge/heading-visual-variables/examples/letter-spacing-0.svg', 'knowledge/heading-visual-variables/examples/letter-spacing-2.svg',
  'knowledge/heading-visual-variables/examples/letter-spacing-8.svg', 'knowledge/heading-visual-variables/examples/line-height-105.svg',
  'knowledge/heading-visual-variables/examples/line-height-12.svg', 'knowledge/heading-visual-variables/examples/line-height-15.svg',
  'knowledge/heading-visual-variables/examples/line-height-18.svg', 'knowledge/heading-visual-variables/examples/typeface-gothic.svg',
  'knowledge/heading-visual-variables/examples/typeface-mincho.svg', 'knowledge/heading-visual-variables/examples/lightness-141414.svg',
  'knowledge/heading-visual-variables/examples/lightness-4a4a4a.svg', 'knowledge/heading-visual-variables/examples/lightness-767676.svg',
  'knowledge/heading-visual-variables/examples/lightness-a3a3a3.svg', 'knowledge/heading-visual-variables/examples/hue-1c1c1c.svg',
  'knowledge/heading-visual-variables/examples/hue-1a2744.svg', 'knowledge/heading-visual-variables/examples/hue-3a1a1a.svg',
  'knowledge/heading-visual-variables/examples/hue-143028.svg', 'knowledge/heading-visual-variables/examples/saturation-2e2e2e.svg',
  'knowledge/heading-visual-variables/examples/saturation-16325c.svg', 'knowledge/heading-visual-variables/examples/saturation-0a3a8c.svg',
  'knowledge/heading-visual-variables/examples/alignment-start.svg', 'knowledge/heading-visual-variables/examples/alignment-middle.svg',
  'knowledge/heading-visual-variables/examples/alignment-end.svg', 'knowledge/heading-visual-variables/examples/following-gap-8.svg',
  'knowledge/heading-visual-variables/examples/following-gap-18.svg', 'knowledge/heading-visual-variables/examples/following-gap-32.svg',
  'knowledge/heading-visual-variables/examples/following-gap-56.svg',
  'knowledge/body-text-visual-variables/examples/alignment-end.svg', 'knowledge/body-text-visual-variables/examples/alignment-middle.svg',
  'knowledge/body-text-visual-variables/examples/alignment-start.svg', 'knowledge/body-text-visual-variables/examples/font-size-14.svg',
  'knowledge/body-text-visual-variables/examples/font-size-16.svg', 'knowledge/body-text-visual-variables/examples/font-size-18.svg',
  'knowledge/body-text-visual-variables/examples/font-size-20.svg', 'knowledge/body-text-visual-variables/examples/font-weight-300.svg',
  'knowledge/body-text-visual-variables/examples/font-weight-400.svg', 'knowledge/body-text-visual-variables/examples/font-weight-500.svg',
  'knowledge/body-text-visual-variables/examples/font-weight-700.svg', 'knowledge/body-text-visual-variables/examples/letter-spacing-0.svg',
  'knowledge/body-text-visual-variables/examples/letter-spacing-05.svg', 'knowledge/body-text-visual-variables/examples/letter-spacing-15.svg',
  'knowledge/body-text-visual-variables/examples/letter-spacing-3.svg', 'knowledge/body-text-visual-variables/examples/lightness-141414.svg',
  'knowledge/body-text-visual-variables/examples/lightness-4a4a4a.svg', 'knowledge/body-text-visual-variables/examples/lightness-767676.svg',
  'knowledge/body-text-visual-variables/examples/lightness-a3a3a3.svg', 'knowledge/body-text-visual-variables/examples/line-height-13.svg',
  'knowledge/body-text-visual-variables/examples/line-height-15.svg', 'knowledge/body-text-visual-variables/examples/line-height-17.svg',
  'knowledge/body-text-visual-variables/examples/line-height-20.svg', 'knowledge/body-text-visual-variables/examples/measure-12.svg',
  'knowledge/body-text-visual-variables/examples/measure-18.svg', 'knowledge/body-text-visual-variables/examples/measure-24.svg',
  'knowledge/body-text-visual-variables/examples/measure-36.svg', 'knowledge/body-text-visual-variables/examples/paragraph-gap-18.svg',
  'knowledge/body-text-visual-variables/examples/paragraph-gap-32.svg', 'knowledge/body-text-visual-variables/examples/paragraph-gap-48.svg',
  'knowledge/body-text-visual-variables/examples/paragraph-gap-8.svg', 'knowledge/body-text-visual-variables/examples/typeface-gothic.svg',
  'knowledge/body-text-visual-variables/examples/typeface-mincho.svg', 'knowledge/emphasis-figure-visual-variables/examples/count-fill-1a1a1a.svg',
  'knowledge/emphasis-figure-visual-variables/examples/count-fill-1a2744.svg', 'knowledge/emphasis-figure-visual-variables/examples/count-fill-767676.svg',
  'knowledge/emphasis-figure-visual-variables/examples/count-size-20.svg', 'knowledge/emphasis-figure-visual-variables/examples/count-size-28.svg',
  'knowledge/emphasis-figure-visual-variables/examples/count-size-36.svg', 'knowledge/emphasis-figure-visual-variables/examples/count-size-48.svg',
  'knowledge/emphasis-figure-visual-variables/examples/count-weight-400.svg', 'knowledge/emphasis-figure-visual-variables/examples/count-weight-600.svg',
  'knowledge/emphasis-figure-visual-variables/examples/count-weight-700.svg', 'knowledge/emphasis-figure-visual-variables/examples/mark-size-16.svg',
  'knowledge/emphasis-figure-visual-variables/examples/mark-size-28.svg', 'knowledge/emphasis-figure-visual-variables/examples/mark-size-40.svg',
  'knowledge/status-visual-variables/examples/fill-1a1a1a.svg', 'knowledge/status-visual-variables/examples/fill-1a4a32.svg',
  'knowledge/status-visual-variables/examples/fill-8a3a1a.svg', 'knowledge/status-visual-variables/examples/weight-400.svg',
  'knowledge/status-visual-variables/examples/weight-600.svg', 'knowledge/status-visual-variables/examples/weight-700.svg',
  'knowledge/button-visual-variables/examples/fill-1a1a1a.svg', 'knowledge/button-visual-variables/examples/fill-3a3a3a.svg',
  'knowledge/button-visual-variables/examples/fill-5c5c5c.svg', 'knowledge/button-visual-variables/examples/pad-18.svg',
  'knowledge/button-visual-variables/examples/pad-32.svg', 'knowledge/button-visual-variables/examples/pad-8.svg',
  'knowledge/button-visual-variables/examples/radius-0.svg', 'knowledge/button-visual-variables/examples/radius-20.svg',
  'knowledge/button-visual-variables/examples/radius-8.svg', 'knowledge/button-visual-variables/examples/weight-400.svg',
  'knowledge/button-visual-variables/examples/weight-600.svg', 'knowledge/button-visual-variables/examples/weight-700.svg',
  'knowledge/list-table-visual-variables/examples/row-gap-13.svg', 'knowledge/list-table-visual-variables/examples/row-gap-18.svg',
  'knowledge/list-table-visual-variables/examples/row-gap-24.svg', 'knowledge/list-table-visual-variables/examples/row-size-14.svg',
  'knowledge/list-table-visual-variables/examples/row-size-16.svg', 'knowledge/list-table-visual-variables/examples/row-size-18.svg',
  'knowledge/grouping-separator-visual-variables/examples/card-pad-16.svg', 'knowledge/grouping-separator-visual-variables/examples/card-pad-28.svg',
  'knowledge/grouping-separator-visual-variables/examples/card-pad-8.svg', 'knowledge/grouping-separator-visual-variables/examples/gap-18.svg',
  'knowledge/grouping-separator-visual-variables/examples/gap-36.svg', 'knowledge/grouping-separator-visual-variables/examples/gap-8.svg',
  'knowledge/grouping-separator-visual-variables/examples/rule-1.svg', 'knowledge/grouping-separator-visual-variables/examples/rule-2.svg',
  'knowledge/grouping-separator-visual-variables/examples/rule-4.svg', 'topics/system-understanding.md', 'topics/system-understanding.html',
  'agent/README.md', 'agent/index.html', 'agent/blank-slate.md', 'agent/blank-slate.html', 'agent/screen-composition.md', 'agent/screen-composition.html',
  'agent/symptoms.md', 'agent/symptoms.html', 'agent/saving-example.md', 'agent/saving-example.html',
  'knowledge/system-status-visibility/KNOWLEDGE.md', 'knowledge/system-status-visibility/index.html',
  'knowledge/system-status-visibility/references/sources.md', 'knowledge/system-status-visibility/references/sources.html',
  'knowledge/error-recovery/KNOWLEDGE.md', 'knowledge/error-recovery/index.html', 'knowledge/error-recovery/references/sources.md', 'knowledge/error-recovery/references/sources.html',
].sort();
const hash = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');
const movedPages = ['knowledge/decision-material-selection.md', 'knowledge/grouping.md', 'knowledge/visual-hierarchy.md'];
const generatedPages = ['index.html', '.nojekyll', 'web/tokens.css', ...movedPages,
  ...expectedFiles.filter(file => file.endsWith('.html'))];

const temporaryDirectories: string[] = [];
afterEach(async () => {
  await Promise.all(temporaryDirectories.splice(0).map(directory => rm(directory, { recursive: true, force: true })));
});

async function fixture() {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'mimic-pages-'));
  temporaryDirectories.push(directory);
  return { directory, out: path.join(directory, '_site') };
}

async function isolatedBuilder(directory: string) {
  const inputs = ['scripts/build-pages.ts', 'scripts/build-guideline.ts', 'scripts/build-knowledge.ts', 'scripts/pages-catalog.ts',
  'scripts/relations.ts', 'scripts/build-relation-graph.ts', 'scripts/design-tokens.ts', 'scripts/pages-design.ts', 'scripts/design-specimens.ts', 'design/reading-paths.json',
    'scripts/pages-fonts.ts', 'scripts/knowledge-images.ts', 'scripts/knowledge-paths.ts', 'scripts/knowledge-view.css',
    `${fontRoot}/integrity.json`, ...expectedFiles.filter(file => !generatedPages.includes(file) && !expectedFontFiles.includes(file))];
  for (const file of inputs) {
    const destination = path.join(directory, file);
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, await readFile(path.join(root, file)));
  }
  const packageDirectory = path.join(directory, 'node_modules/gen-interface-jp');
  await mkdir(packageDirectory, { recursive: true });
  for (const relative of ['package.json', ...expectedFontFiles.map(file => file.slice(fontRoot.length + 1))]) {
    const destination = path.join(packageDirectory, relative);
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, await readFile(path.join(root, 'node_modules/gen-interface-jp', relative)));
  }
  const markedUrl = process.env.MARKED_MODULE ? pathToFileURL(path.resolve(process.env.MARKED_MODULE)).href : import.meta.resolve('marked');
  await symlink(path.resolve(path.dirname(fileURLToPath(markedUrl)), '..'), path.join(directory, 'node_modules/marked'));
  return import(pathToFileURL(path.join(directory, 'scripts/build-pages.ts')).href) as Promise<typeof import('../scripts/build-pages.ts')>;
}

async function filesIn(directory: string, prefix = ''): Promise<string[]> {
  const files: string[] = [];
  for (const name of await readdir(directory)) {
    const file = prefix ? `${prefix}/${name}` : name;
    const info = await lstat(path.join(directory, name));
    assert.ok(!info.isSymbolicLink());
    if (info.isDirectory()) files.push(...await filesIn(path.join(directory, name), file));
    else files.push(file);
  }
  return files.sort();
}

test('Pages contains exactly the reviewed files and repeated builds preserve their bytes', async () => {
  const { out } = await fixture();
  assert.equal(expectedFiles.length, 751);
  assert.deepEqual(await buildPages(out), expectedFiles);
  assert.deepEqual(await filesIn(out), expectedFiles);
  const before = await Promise.all(expectedFiles.map(file => readFile(path.join(out, file))));
  await buildPages(out);
  const after = await Promise.all(expectedFiles.map(file => readFile(path.join(out, file))));
  assert.deepEqual(after, before);
  assert.equal((await readFile(path.join(out, '.nojekyll'))).length, 0);
  const entry = await readFile(path.join(out, 'index.html'), 'utf8');
  const designGuide = await readFile(path.join(out, 'guideline/design-system.html'), 'utf8');
  assert.ok(designGuide.includes('</article><div class="design-specimens">'), 'the design guide must include generated sibling specimens');
  assert.ok(designGuide.includes('href="design-system.html#design-color-specimens"')
    && designGuide.includes('href="design-system.html#design-type-specimens"'), 'the source sections must link to their Pages specimens');
  assert.doesNotMatch(entry, /http-equiv="refresh"/);
  assert.match(entry, /<h1 class="type-section" id="questions-title">疑問から探す<\/h1>/,
    'the home page title must identify the question lookup section');
  assert.equal([...entry.matchAll(/<h3><a href="knowledge\//g) ].length, conceptIds.length, 'catalog must expose all reviewed concepts');
  assert.match(entry, /AI Slop/);
  assert.ok(entry.includes('href="agent/index.html"'), 'catalog must open the UI improvement workflow');
  const workflow = await readFile(path.join(out, 'agent/index.html'), 'utf8');
  assert.ok(workflow.includes('href="symptoms.html"') && workflow.includes('href="saving-example.html"'),
    'workflow must lead to the symptom index and worked example');
  assert.deepEqual(await readFile(path.join(out, 'agent/README.md')), await readFile(path.join(root, 'agent/README.md')),
    'the external AI must receive the canonical workflow Markdown');
  assert.ok(entry.includes('href="topics/product-design.html">プロダクトデザインの進め方と定義</a>'),
    'catalog must open the product design topic reader');
  assert.ok(entry.includes('href="topics/scenario-to-screen.html"'), 'catalog must open the scenario topic reader');
  assert.ok(entry.includes('href="topics/decision-material-selection.html"'), 'catalog must open the topic reader');
  assert.ok(entry.includes('href="topics/product-ui-design.html"'), 'catalog must open the UI design topic reader');
  assert.ok(entry.includes('href="topics/development-diagrams.html"'), 'catalog must open the development diagram topic reader');
  assert.doesNotMatch(entry, /正式採用|採用済み|掲載済み/, 'catalog must not show adoption labels');
  const catalogVersions = Object.fromEntries([...entry.matchAll(
    /<li><h3><a href="knowledge\/([^/]+)\/">[^<]+<\/a><\/h3>[\s\S]*?<p class="meta">v([^<]+)<\/p><\/li>/g,
  )].map(([, id, version]) => [id, version]));
  const sourceVersions = Object.fromEntries(await Promise.all(conceptIds.map(async id => [id,
    (await readFile(path.join(root, 'knowledge', id, 'KNOWLEDGE.md'), 'utf8')).match(/^version: "?([^"\n]+)"?$/m)?.[1]])));
  assert.deepEqual(catalogVersions, sourceVersions, 'catalog must map each concept to its source version');
  for (const file of ['knowledge/README.md', 'topics/color.html', 'topics/ai-slop.html',
    'topics/color.md', 'topics/ai-slop.md', 'topics/product-ui-design.md', 'topics/product-ui-design.html',
    'topics/product-design.md', 'topics/product-design.html']) {
    const content = await readFile(path.join(out, file), 'utf8');
    assert.doesNotMatch(content, /正式採用|採用済み|掲載済み/, `${file}: reader must not show adoption labels`);
  }
  assert.doesNotMatch(entry, /href="(?:[^"]*\/)?research\//, 'catalog must not link to retired research directories');
  assert.ok(expectedFiles.every(file => !/\.pdf$|^output\/|^\.agents\/|^\.git\/|^README\.md$|(?:^|\/)logs?(?:\/|$)|\.log$/i.test(file)));
});

test('Pages uses only pinned same-origin font subsets and keeps their license', async () => {
  const { out } = await fixture();
  await buildPages(out);
  const manifest: Record<string, { size: number; sha256: string }> = JSON.parse(
    await readFile(path.join(root, fontRoot, 'integrity.json'), 'utf8'));
  assert.deepEqual(Object.keys(manifest).sort(), expectedFontFiles.map(file => file.slice(fontRoot.length + 1)).sort(),
    'every published font asset must be pinned');
  for (const file of expectedFontFiles) {
    const relative = file.slice(fontRoot.length + 1);
    const bytes = await readFile(path.join(out, file));
    assert.deepEqual(bytes, await readFile(path.join(root, 'node_modules/gen-interface-jp', relative)),
      `${file}: copied from the pinned npm dependency`);
    assert.equal(bytes.length, manifest[relative]?.size, `${file}: pinned byte length`);
    assert.equal(hash(bytes), manifest[relative]?.sha256, `${file}: pinned SHA-256`);
    if (file.endsWith('.woff2')) assert.equal(bytes.toString('ascii', 0, 4), 'wOF2', `${file}: WOFF2 signature`);
  }
  const ofl = await readFile(path.join(out, fontRoot, 'OFL.txt'), 'utf8');
  assert.match(ofl, /SIL OPEN FONT LICENSE Version 1\.1/);
  for (const weight of ['400', '600']) {
    const css = await readFile(path.join(out, fontRoot, `${weight}.css`), 'utf8');
    const references = [...css.matchAll(/url\("([^"]+)"\)/g)].map(match => match[1]);
    assert.deepEqual(references, Array.from({ length: 128 }, (_, index) =>
      `./w/normal/${weight}/${String(index).padStart(3, '0')}.woff2`));
    assert.doesNotMatch(css, /@import|https?:/i);
  }
  for (const file of expectedFiles.filter(file => file.endsWith('.html') && !file.startsWith('prototypes/'))) {
    const html = await readFile(path.join(out, file), 'utf8');
    const prefix = path.posix.relative(path.posix.dirname(file), fontRoot);
    assert.ok(html.includes(`href="${prefix}/400.css"`), `${file}: body font CSS`);
    assert.ok(html.includes(`href="${prefix}/600.css"`), `${file}: heading font CSS`);
    assert.ok(html.includes('<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src \'self\'; '
      + 'style-src \'self\' \'unsafe-inline\'; font-src \'self\'; base-uri \'none\'; form-action \'none\''
      + "; script-src 'self'" + '">'),
    `${file}: reading pages may execute only same-origin enhancement scripts`);
    assert.doesNotMatch(html, /cdn\.jsdelivr\.net|@import/);
  }
  assert.ok(!expectedFiles.some(file => file.startsWith(fontRoot)
    && /integrity\.json|\/README\.md$/.test(file)));
});

test('altered font bytes fail before Pages output is updated', async () => {
  const { directory, out } = await fixture();
  const isolated = await isolatedBuilder(directory);
  await isolated.buildPages(out);
  const entry = path.join(out, 'index.html');
  await writeFile(entry, 'keep the previous output');
  const subset = path.join(directory, 'node_modules/gen-interface-jp/w/normal/400/127.woff2');
  const bytes = await readFile(subset);
  bytes[8] = bytes[8]! ^ 1;
  await writeFile(subset, bytes);
  await assert.rejects(isolated.buildPages(out), /Font asset differs from pinned v0\.8\.0/);
  assert.equal(await readFile(entry, 'utf8'), 'keep the previous output');
});

test('every local HTML and Markdown link resolves inside the artifact at the GitHub project prefix', async () => {
  const { out } = await fixture();
  await buildPages(out);
  const prefix = 'https://example.test/mimic/';
  for (const file of expectedFiles.filter(file => /\.(html|md)$/.test(file))) {
    const text = await readFile(path.join(out, file), 'utf8');
    const links: string[] = [];
    if (file.endsWith('.html')) {
      links.push(...[...text.matchAll(/(?:href|src)="([^"]*)"/g)].map(match => {
        assert.ok(match[1] !== undefined);
        return match[1];
      }));
    } else {
      marked.walkTokens(marked.lexer(text.replace(/^---\n[\s\S]*?\n---\n/, '')), token => {
        if (token.type === 'link' || token.type === 'image') links.push(token.href);
      });
    }
    for (const href of links) {
      if (/^https?:\/\//i.test(href)) continue;
      assert.ok(!href.startsWith('/') && !/^[a-z][a-z\d+.-]*:/i.test(href), `${file}: unsupported local link ${href}`);
      const resolved = new URL(href.replaceAll('&amp;', '&'), new URL(file, prefix));
      assert.ok(resolved.href.startsWith(prefix), `${file}: link escapes /mimic/: ${href}`);
      let target = decodeURIComponent(resolved.pathname.slice('/mimic/'.length));
      if (target.endsWith('/')) target += 'index.html';
      assert.ok(expectedFiles.includes(target), `${file}: unpublished target ${href}`);
      assert.ok((await lstat(path.join(out, target))).isFile());
      if (resolved.hash && target.endsWith('.html')) {
        const html = await readFile(path.join(out, target), 'utf8');
        assert.ok(html.includes(`id="${decodeURIComponent(resolved.hash.slice(1))}"`), `${file}: missing anchor ${href}`);
      }
    }
  }
});

test('canonical Markdown copies and generated readers retain source metadata and provenance', async () => {
  const { out } = await fixture();
  await buildPages(out);
  for (const file of expectedFiles.filter(file => !generatedPages.includes(file) && !expectedFontFiles.includes(file))) {
    assert.deepEqual(await readFile(path.join(out, file)), await readFile(path.join(root, file)), file);
  }
  const topicMarkdown = await readFile(path.join(out, 'topics/decision-material-selection.md'), 'utf8');
  assert.match(topicMarkdown, /^version: "1\.2\.0"$/m, 'canonical topic version must remain intact');
  assert.doesNotMatch(topicMarkdown, /^status:/m);
  const provenanceCases: [string, string, string][] = [
    ['topics/decision-material-selection.html', 'topics/decision-material-selection.md', '1.2.0'],
    ['topics/product-ui-design.html', 'topics/product-ui-design.md', '1.0.0'],
    ['topics/scenario-to-screen.html', 'topics/scenario-to-screen.md', '1.0.0'],
  ];
  for (const [htmlFile, sourceFile, expectedVersion] of provenanceCases) {
    const html = await readFile(path.join(out, htmlFile), 'utf8');
    const source = await readFile(path.join(root, sourceFile));
    assert.ok(html.includes(`<dt>version</dt><dd>${expectedVersion}</dd>`), 'canonical topic reader must show source version');
    assert.ok(html.includes('<dt>scope</dt><dd>'), 'canonical topic reader must show source scope');
    assert.doesNotMatch(html, /<dt>status<\/dt>|<span class="badge">/);
    assert.ok(html.includes(`<dt>source</dt><dd>${sourceFile}</dd>`));
    assert.ok(html.includes(`<meta name="source-sha256" content="${hash(source)}">`), 'canonical topic reader must match source SHA-256');
    assert.doesNotMatch(html, /\/Users\/|\/home\/runner\/|KNOWLEDGE \/ LOCAL VIEW/);
  }
});

test('the recording example opens the same byte-preserved static diagram from Markdown and HTML', async () => {
  const { out } = await fixture();
  await buildPages(out);
  const diagramFile = 'knowledge/interaction-design/examples/recording-app-layout.svg';
  const exampleBase = 'knowledge/interaction-design/examples/recording-app';
  const markdown = await readFile(path.join(out, `${exampleBase}.md`), 'utf8');
  const html = await readFile(path.join(out, `${exampleBase}.html`), 'utf8');
  assert.match(markdown, /\[[^\]\n]+\]\(recording-app-layout\.svg\)/,
    'canonical example must link to the reviewed diagram');
  assert.ok(html.includes('href="recording-app-layout.svg"'), 'example reader must open the reviewed SVG diagram');
  assert.match(html, /<img src="recording-app-layout\.svg" alt="[^"]+">/,
    'example reader must display the reviewed diagram with alternative text');
  assert.doesNotMatch(html, /<(?:svg|object|embed)\b/i, 'SVG source must remain a separate image resource');
  assert.deepEqual(await readFile(path.join(out, diagramFile)), await readFile(path.join(root, diagramFile)),
    'published static diagram must preserve source bytes');
  await assert.rejects(access(path.join(out, 'knowledge/interaction-design/examples/recording-app-layout.html')), { code: 'ENOENT' });
});

test('invalid guideline input leaves all existing Pages output untouched', async () => {
  const { directory, out } = await fixture();
  const isolated = await isolatedBuilder(directory);
  await isolated.buildPages(out);
  const before = await Promise.all(expectedFiles.map(file => readFile(path.join(out, file))));
  await writeFile(path.join(directory, 'guideline/README.md'), '# 利用ガイド\n\n## 本文\n\n<script>外部コード</script>\n');
  await assert.rejects(isolated.buildPages(out), /Guideline source: unsupported html/);
  assert.deepEqual(await Promise.all(expectedFiles.map(file => readFile(path.join(out, file)))), before);
});

test('invalid reading design inputs preserve the previous Pages output', async () => {
  const { directory, out } = await fixture();
  const isolated = await isolatedBuilder(directory);
  await isolated.buildPages(out);
  const entry = path.join(out, 'index.html');
  await writeFile(entry, 'keep the previous output');
  const tokenPath = path.join(directory, 'design/tokens.json');
  const source = await readFile(tokenPath, 'utf8');
  await writeFile(tokenPath, source.replace('#171717', 'red; display:none'));
  await assert.rejects(isolated.buildPages(out), /Invalid color/, 'invalid design tokens must reject before updating output');
  assert.equal(await readFile(entry, 'utf8'), 'keep the previous output');
  await writeFile(tokenPath, source);
  const pathsFile = path.join(directory, 'design/reading-paths.json');
  await writeFile(pathsFile, (await readFile(pathsFile, 'utf8')).replace('近接は、画面上で関係を感じ取るための表現です。', '根拠のない案内。'));
  await assert.rejects(isolated.buildPages(out), /basis differs from source/, 'invalid reading evidence must reject before updating output');
  assert.equal(await readFile(entry, 'utf8'), 'keep the previous output');
});

test('old Markdown URLs become generated navigation while concept scripts remain unexecuted and unpublished', async () => {
  const { directory, out } = await fixture();
  const isolated = await isolatedBuilder(directory);
  const marker = path.join(directory, 'script-was-run.txt');
  const script = path.join(directory, 'knowledge/grouping/scripts/example.ts');
  await mkdir(path.dirname(script), { recursive: true });
  await writeFile(script, `import { writeFileSync } from 'node:fs';\nwriteFileSync(${JSON.stringify(marker)}, 'executed');\n`);
  await mkdir(path.join(out, 'knowledge'), { recursive: true });
  for (const file of movedPages) await writeFile(path.join(out, file), 'old source content');
  await isolated.buildPages(out);
  for (const [file, target] of [
    ['knowledge/decision-material-selection.md', '../topics/decision-material-selection.md'],
    ['knowledge/grouping.md', 'grouping/KNOWLEDGE.md'],
    ['knowledge/visual-hierarchy.md', 'visual-hierarchy/KNOWLEDGE.md'],
  ]) {
    assert.ok(file && target);
    const alias = await readFile(path.join(out, file), 'utf8');
    assert.match(alias, /移動案内.*正本ではありません/);
    assert.ok(alias.includes(`](${target})`));
    assert.doesNotMatch(alias, /old source content|^---/);
  }
  assert.deepEqual(await filesIn(out), expectedFiles);
  await assert.rejects(access(marker), { code: 'ENOENT' });
  await assert.rejects(access(path.join(out, 'knowledge/grouping/scripts/example.ts')), { code: 'ENOENT' });
});

test('readers can reach both guideline pages, their original Markdown, and the current knowledge page', async () => {
  const { out } = await fixture();
  await buildPages(out);
  const topic = await readFile(path.join(out, 'topics/decision-material-selection.html'), 'utf8');
  assert.ok(topic.includes('href="../guideline/index.html"'), 'topic reader must open the guideline');
  const formerEntry = await readFile(path.join(out, 'prototypes/decision-material-selection/index.html'), 'utf8');
  assert.ok(formerEntry.includes('url=../../topics/decision-material-selection.html'));
  assert.doesNotMatch(formerEntry, /<dt>status<\/dt>|<article>/);
  for (const [htmlFile, sourceFile] of [['guideline/index.html', 'guideline/README.md']]) {
    assert.ok(htmlFile && sourceFile);
    const html = await readFile(path.join(out, htmlFile), 'utf8');
    const source = await readFile(path.join(root, sourceFile));
    assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length, 1, htmlFile);
    assert.ok(html.includes(`<dt>source</dt><dd>${sourceFile}</dd>`));
    assert.ok(html.includes(`<meta name="source-sha256" content="${hash(source)}">`));
    const originalLinks = [...html.matchAll(/href="([^"]*)"/g)].filter(match => match[1] === path.basename(sourceFile));
    assert.equal(originalLinks.length, 2);
    assert.match(html, /class="brand" href="\.\.\/index.html"/);
    assert.match(html, /href="#content"/);
    assert.match(html, /<nav aria-label="このページの目次">/);
    assert.doesNotMatch(html, /\/Users\/|\/home\/runner\//);
  }
});

test('unknown files, unknown directories, and symlinks fail before any existing output is overwritten', async () => {
  for (const kind of ['file', 'directory', 'symlink', 'root-symlink']) {
    const { directory, out } = await fixture();
    const untouched = path.join(directory, 'untouched.txt');
    await writeFile(untouched, 'outside content');
    if (kind === 'root-symlink') {
      await symlink(directory, out);
    } else {
      await buildPages(out);
      await writeFile(path.join(out, 'index.html'), 'leave existing output untouched');
      if (kind === 'file') await writeFile(path.join(out, 'private-log.txt'), 'private content');
      if (kind === 'directory') await mkdir(path.join(out, 'output'));
      if (kind === 'symlink') await symlink(untouched, path.join(out, 'knowledge/grouping.md.link'));
    }
    await assert.rejects(buildPages(out), /Pages output/);
    if (kind !== 'root-symlink') assert.equal(await readFile(path.join(out, 'index.html'), 'utf8'), 'leave existing output untouched');
    if (kind === 'file') assert.equal(await readFile(path.join(out, 'private-log.txt'), 'utf8'), 'private content');
    assert.equal(await readFile(untouched, 'utf8'), 'outside content');
  }
});

const plainText = (html: string) => html.replace(/<[^>]*>/g, ' ')
  .replace(/&(amp|lt|gt|quot|#39);/g, (_, entity: string) =>
    ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[entity]!)
  .replace(/\s+/g, ' ').trim();

test('HTML readers retain every source block, concept version, and paths to related knowledge and supplements', async () => {
  const { out } = await fixture();
  await buildPages(out);
  const readers = expectedFiles.filter(file => file.startsWith('knowledge/') && file.endsWith('.html'));
  assert.equal(readers.length, 146);
  for (const htmlFile of readers) {
    const sourceFile = htmlFile.endsWith('/index.html') ? htmlFile.replace(/index\.html$/, 'KNOWLEDGE.md') : htmlFile.replace(/\.html$/, '.md');
    const source = await readFile(path.join(root, sourceFile), 'utf8');
    const html = await readFile(path.join(out, htmlFile), 'utf8');
    const article = html.match(/<article class="prose">([\s\S]*?)<\/article>/)?.[1];
    assert.ok(article, `${htmlFile}: reader article must remain available`);
    const visible = plainText(html.slice(html.indexOf('</style>')));
    for (const token of marked.lexer(source.replace(/^---\n[\s\S]*?\n---\n/, ''))) {
      if (token.type === 'space') continue;
      assert.ok(visible.includes(plainText(marked.Parser.parse([token]))), `${htmlFile}: source block must remain readable`);
    }
    assert.ok(html.includes(`<meta name="source-sha256" content="${hash(Buffer.from(source))}">`), htmlFile);
    assert.ok(html.includes('<a class="brand" href="'), htmlFile);
    if (sourceFile.endsWith('/KNOWLEDGE.md')) {
      const version = source.match(/^version: "?([^"\n]+)"?$/m)![1]!;
      assert.ok(html.includes(`<dt>version</dt><dd>${version}</dd>`), htmlFile);
      assert.ok(html.includes(`<span>v${version}</span>`), htmlFile);
      assert.doesNotMatch(html, /<dt>status<\/dt>|<span class="badge">/, `${htmlFile}: removed metadata must not appear`);
      assert.ok(article.includes('href="references/sources.html"'), `${htmlFile}: sources must open in the reader`);
    } else {
      assert.ok(html.includes('href="../index.html"'), `${htmlFile}: supplement must return to its concept`);
      assert.doesNotMatch(html, /<span class="badge">/, `${htmlFile}: supplement must not show a state badge`);
    }
  }
  const grouping = await readFile(path.join(out, 'knowledge/grouping/index.html'), 'utf8');
  assert.ok(grouping.includes('href="../visual-hierarchy/index.html"'), 'related concepts must open in the reader');
  assert.ok(grouping.includes('href="examples/schedule.html"'), 'examples must open in the reader');
  assert.ok(grouping.includes('href="KNOWLEDGE.md"'), 'canonical Markdown must remain available');
  assert.ok(grouping.includes('href="../../topics/decision-material-selection.html"'),
    'related topic must open in the reader');
});

test('topics retain their text and open every explicitly related concept reader', async () => {
  const { out } = await fixture();
  await buildPages(out);
  const topics = [
    ['decision-material-selection', ['ecological-interface-design', 'external-representations', 'conceptual-models',
      'grouping', 'visual-hierarchy', 'aesthetic-and-minimalist-design', 'layout-spacing'], '1.2.0'],
    ['scenario-to-screen', ['scenario-based-design', 'goal-directed-design', 'reflective-conversation', 'sketches-and-prototypes'], '1.0.0'],
  ] as const;
  for (const [topic, ids, expectedVersion] of topics) {
    const source = await readFile(path.join(root, `topics/${topic}.md`), 'utf8');
    const html = await readFile(path.join(out, `topics/${topic}.html`), 'utf8');
    const visible = plainText(html.slice(html.indexOf('</style>')));
    for (const token of marked.lexer(source.replace(/^---\n[\s\S]*?\n---\n/, ''))) {
      if (token.type === 'space') continue;
      assert.ok(visible.includes(plainText(marked.Parser.parse([token]))), 'topic source block must remain readable');
    }
    assert.ok(html.includes(`<meta name="source-sha256" content="${hash(Buffer.from(source))}">`));
    assert.ok(html.includes(`<dt>version</dt><dd>${expectedVersion}</dd>`));
    assert.ok(html.includes(`href="${topic}.md"`), 'canonical topic Markdown must remain available');
    for (const id of ids) {
      assert.ok(html.includes(`href="../knowledge/${id}/index.html"`), `${id}: topic must open the concept reader`);
    }
  }
});

test('the product design topic retains its title, text, and seven concept reader paths', async () => {
  const { out } = await fixture();
  await buildPages(out);
  const source = await readFile(path.join(root, 'topics/product-design.md'), 'utf8');
  const html = await readFile(path.join(out, 'topics/product-design.html'), 'utf8');
  const visible = plainText(html.slice(html.indexOf('</style>')));
  assert.ok(html.includes('<h1 class="type-title" id="title">プロダクトデザインの進め方と定義</h1>'));
  assert.doesNotMatch(html, /<meta name="knowledge-version"|<dt>version<\/dt>/, 'title-only topic must not invent a version');
  for (const token of marked.lexer(source.replace(/^---\n[\s\S]*?\n---\n/, ''))) {
    if (token.type === 'space') continue;
    assert.ok(visible.includes(plainText(marked.Parser.parse([token]))), 'product design topic source block must remain readable');
  }
  assert.ok(html.includes(`<meta name="source-sha256" content="${hash(Buffer.from(source))}">`));
  assert.ok(html.includes('href="product-design.md"'), 'canonical product design topic Markdown must remain available');
  for (const id of ['human-centered-design', 'double-diamond', 'user-research', 'user-needs',
    'user-stories', 'usability-testing', 'heart-framework']) {
    assert.ok(html.includes(`href="../knowledge/${id}/index.html"`), `${id}: product design topic must open the concept reader`);
  }
  assert.ok(html.includes('href="../knowledge/user-stories/index.html#受入条件"'), 'product design topic must retain the acceptance section');
});

test('the UI design topic and six concepts retain their text and reader paths', async () => {
  const { out } = await fixture();
  await buildPages(out);
  const source = await readFile(path.join(root, 'topics/product-ui-design.md'), 'utf8');
  const html = await readFile(path.join(out, 'topics/product-ui-design.html'), 'utf8');
  const visible = plainText(html.slice(html.indexOf('</style>')));
  for (const token of marked.lexer(source.replace(/^---\n[\s\S]*?\n---\n/, ''))) {
    if (token.type === 'space') continue;
    assert.ok(visible.includes(plainText(marked.Parser.parse([token]))), 'UI topic source block must remain readable');
  }
  assert.ok(html.includes('href="product-ui-design.md"'), 'canonical UI topic Markdown must remain available');
  for (const id of ['human-centered-design', 'user-journeys', 'information-architecture',
    'interaction-design', 'design-systems', 'usability-testing']) {
    assert.ok(html.includes(`href="../knowledge/${id}/index.html"`), `${id}: UI topic must open the concept reader`);
    const concept = await readFile(path.join(out, `knowledge/${id}/index.html`), 'utf8');
    assert.ok(concept.includes('href="references/sources.html"'), `${id}: concept must open its sources`);
    assert.match(concept, /href="\.\.\/[a-z][a-z0-9-]+\/index\.html"/,
      `${id}: concept must open another concept reader`);
  }
  const interaction = await readFile(path.join(out, 'knowledge/interaction-design/index.html'), 'utf8');
  assert.ok(interaction.includes('href="examples/recording-app.html"'), 'interaction example must open in the reader');
});

test('unsafe concept links fail before existing Pages output is changed', async () => {
  const { directory, out } = await fixture();
  const isolated = await isolatedBuilder(directory);
  await isolated.buildPages(out);
  const before = await Promise.all(expectedFiles.map(file => readFile(path.join(out, file))));
  const sourceFile = path.join(directory, 'knowledge/grouping/KNOWLEDGE.md');
  const source = await readFile(sourceFile, 'utf8');
  const changed = source.replace('## 概念', '## 概念\n\n[外部コード](javascript:alert(1))');
  await writeFile(sourceFile, changed);
  const graphPath = path.join(directory, 'relations/graph.json');
  const graph = JSON.parse(await readFile(graphPath, 'utf8')) as { nodes: Array<{ id: string; sha256: string }> };
  graph.nodes.find(node => node.id === 'grouping')!.sha256 = hash(Buffer.from(changed));
  await writeFile(graphPath, JSON.stringify(graph));
  await assert.rejects(isolated.buildPages(out), /Source schema: unsupported link protocol/,
    'unsafe concept links must reject before Pages output changes');
  assert.deepEqual(await Promise.all(expectedFiles.map(file => readFile(path.join(out, file)))), before);
});

test('reviewed figure bytes and responsive reader images publish together and bad figure inputs preserve existing output', async () => {
  const { directory, out } = await fixture();
  const isolated = await isolatedBuilder(directory);
  await isolated.buildPages(out);
  for (const [id, name, reader] of [
    ['c4-model', 'c4-context', 'visual-guide'],
    ['c4-model', 'c4-container', 'visual-guide'],
    ['c4-model', 'c4-component', 'visual-guide'],
    ['c4-model', 'c4-code', 'visual-guide'],
    ['c4-model', 'c4-deployment', 'visual-guide'],
    ['c4-model', 'c4-dynamic', 'visual-guide'],
    ['uml', 'uml-use-case', 'visual-guide'],
    ['uml', 'uml-class', 'visual-guide'],
    ['uml', 'uml-component', 'visual-guide'],
    ['uml', 'uml-deployment', 'visual-guide'],
    ['uml', 'uml-sequence', 'visual-guide'],
    ['uml', 'uml-activity', 'visual-guide'],
    ['uml', 'uml-state', 'visual-guide'],
    ['data-flow-diagrams', 'dfd-context', 'visual-guide'],
    ['data-flow-diagrams', 'dfd-logical', 'visual-guide'],
    ['data-flow-diagrams', 'dfd-physical', 'visual-guide'],
    ['data-flow-diagrams', 'dfd-trust-boundary', 'visual-guide'],
    ['entity-relationship-diagrams', 'er-conceptual', 'visual-guide'],
    ['entity-relationship-diagrams', 'er-logical', 'visual-guide'],
    ['entity-relationship-diagrams', 'er-physical', 'visual-guide'],
    ['statistical-charts', 'chart-line', 'visual-guide'],
    ['statistical-charts', 'chart-bar', 'visual-guide'],
    ['statistical-charts', 'chart-histogram', 'visual-guide'],
    ['statistical-charts', 'chart-boxplot', 'visual-guide'],
    ['statistical-charts', 'chart-scatter', 'visual-guide'],
    ['statistical-charts', 'chart-heatmap', 'visual-guide'],
    ['statistical-charts', 'chart-stacked-bar', 'visual-guide'],
    ['statistical-charts', 'chart-stacked-area', 'visual-guide'],
    ['uml', 'flowchart', 'development-flows'],
    ['uml', 'screen-flow', 'development-flows'],
    ['uml', 'gantt', 'development-flows'],

    ['alignment-and-grids', 'alignment', 'alignment'], ['color-context', 'surrounding-colors', 'surrounding-colors'],
    ['interaction-design', 'recording-app-layout', 'recording-app'],
    ['ui-layering', 'layer-comparison', 'overlap'], ['ui-layering', 'layer-order', 'layer-order'],
  ]) {
    const file = `knowledge/${id}/examples/${name}.svg`;
    assert.deepEqual(await readFile(path.join(out, file)), await readFile(path.join(root, file)), 'published figure must retain reviewed bytes');
    const html = await readFile(path.join(out, `knowledge/${id}/examples/${reader}.html`), 'utf8');
    assert.ok(html.includes(`<img src="${name}.svg" alt="`), 'reader image must refer to the published figure');
    assert.ok(html.includes(`href="${name}.svg"`), 'reader must retain a full-size figure link');
    assert.ok(html.includes('img { max-width: 100%; height: auto; }'), 'reader figures must fit a narrow viewport');
  }
  const file = path.join(directory, 'knowledge/alignment-and-grids/examples/alignment.svg');
  const before = await Promise.all(expectedFiles.map(name => readFile(path.join(out, name))));
  await writeFile(file, '<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="450"><script>alert(1)</script></svg>');
  await assert.rejects(isolated.buildPages(out), /static SVG/, 'bad figure inputs must reject before any output mutation');
  assert.deepEqual(await Promise.all(expectedFiles.map(name => readFile(path.join(out, name)))), before);
  await rm(file);
  await assert.rejects(isolated.buildPages(out), { code: 'ENOENT' });
  assert.deepEqual(await Promise.all(expectedFiles.map(name => readFile(path.join(out, name)))), before);
  await symlink(path.join(root, 'knowledge/alignment-and-grids/examples/alignment.svg'), file);
  await assert.rejects(isolated.buildPages(out), /regular file/);
  assert.deepEqual(await Promise.all(expectedFiles.map(name => readFile(path.join(out, name)))), before);
});
