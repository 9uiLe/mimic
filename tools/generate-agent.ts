import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { crapDomain } from "../content/crap";
import { INSET_PX } from "../schema/crap";
import { loadStaticContent } from "./load-content";
import { AGENT_OUT } from "./paths";

function stableStringify(value: unknown): string {
  return `${JSON.stringify(sortValue(value), null, 2)}\n`;
}

function sortValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortValue);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, child]) => [key, sortValue(child)]),
    );
  }
  return value;
}

let cachedOutputs: Promise<Record<string, string>> | undefined;

export async function getAgentOutputs(): Promise<Record<string, string>> {
  cachedOutputs ??= buildAgentOutputs();
  return cachedOutputs;
}

export async function generateAgentOutputs(outDir: string): Promise<Record<string, string>> {
  const files = await getAgentOutputs();
  await mkdir(outDir, { recursive: true });
  for (const [name, body] of Object.entries(files)) {
    await writeFile(join(outDir, name), body);
  }
  return files;
}

async function buildAgentOutputs(): Promise<Record<string, string>> {
  const { curriculum, rules, sources } = await loadStaticContent();
  const complete = curriculum.themes.filter((theme) => theme.status === "complete");
  const planned = curriculum.themes.filter((theme) => theme.status === "planned");

  const rulesJson = {
    generatedFrom: "content/",
    pagesBase: "/mimic/",
    completeThemes: complete.map((theme) => theme.slug),
    plannedThemes: planned.map((theme) => theme.slug),
    crap: crapDomain,
    rules: [...rules].sort((a, b) => a.id.localeCompare(b.id)),
    sources: [...sources].sort((a, b) => a.id.localeCompare(b.id)),
  };

  const llms = [
    "# mimic",
    "",
    "Design Knowledge for engineers and AI agents. Human pages and these files are generated from the same content/ source of truth.",
    "",
    "## How to use",
    "- Read this file first.",
    "- Then read /mimic/agent/rules.json for machine-readable guardrails.",
    "",
    "## Categories",
    ...curriculum.categories.flatMap((category) => [
      `### ${category.title}`,
      ...category.themeIds.map((themeId) => {
        const theme = complete.find((item) => item.id === themeId);
        return theme
          ? `- ${theme.id} ${theme.title.ja} (${theme.title.en}): /mimic/themes/${theme.slug}/`
          : `- ${themeId}: planned`;
      }),
    ]),
    "",
    "## Complete themes",
    ...complete.map(
      (theme) =>
        `- ${theme.id} ${theme.title.ja} (${theme.title.en}): /mimic/themes/${theme.slug}/`,
    ),
    "",
    "## Planned themes",
    ...planned.map((theme) => `- ${theme.id} ${theme.title.ja}: planned`),
    "",
    "## Glossary",
    "- /mimic/glossary/",
    "",
    "## CRAP Domain Model",
    `- ${crapDomain.summary}`,
    `- Pipeline: ${crapDomain.pipeline.join(" -> ")}`,
    `- Proximity: ${crapDomain.proximity.law}`,
    ...crapDomain.proximity.coupling.map(
      (entry) => `- coupling ${entry.level} = ${entry.px}px (${entry.meaning})`,
    ),
    ...crapDomain.proximity.coupling.map(
      (entry) => `- inset ${entry.level} = ${INSET_PX[entry.level]}px`,
    ),
    `- Contrast: ${crapDomain.contrast.law}`,
    `- Alignment: ${crapDomain.alignment.law}`,
    `- Repetition: ${crapDomain.repetition.law}`,
    "",
    "## Spacing scale",
    "- Non-zero padding, margin, gap, row-gap, column-gap, and inter-component whitespace must be 4, 8, 16, 24, 32, 40, 48, or 64 px.",
    "- 0 is allowed for resets. auto is allowed only for horizontal centering such as margin-inline: auto.",
    "- Use tokens --space-4, --space-8, --space-16, --space-24, --space-32, --space-40, --space-48, --space-64. Section gaps use 48px on desktop / 40px on mobile.",
    "- Demo sections keep heading and controls in the page flow. Only the preview frame uses a 20px inset.",
    "- Guardrail id: spacing-scale. See /mimic/agent/rules.json and /mimic/guardrails/.",
    "",
    "## Compact typography",
    "- UI text uses 4 page roles: heading-1 20px/1.25/700/-0.02em (18px on viewports <= 640px), heading-2 16px/1.3/600/-0.01em (16px on <= 640px), body-1 13px/1.7/400/0em, body-2 13px/1.5/400/0.01em. Body and supporting text share 13px and stay distinct by leading, tracking, weight, and ink color. Demo chrome and [data-demo-id] previews use the same page roles: demo section headings match page h2, intro/caption text uses body-1, notes/measures/labels use body-2 or body-1, tabs and switch labels use body-1, and primary CTA text uses body-1 size with weight 600. There is no separate demo type baseline.",
    "- Specimen exceptions stay scoped to the lesson: theme 04 recipe-article typography-demo (recipe 13/16/19 px sizes and recipe leading/tracking), theme 17 dynamic-type-demo (scaled specimen sizes), theme 01 plan-card hierarchy-demo (demonstrated size/weight steps), and before-demo panels that show an intentional bad example. Theme 34 long-text and theme 53 optical demos keep page roles for surrounding chrome; they do not introduce extra type sizes.",
    "- Rendered h2 elements use weight 700 to sharpen section hierarchy while other primary 16px text stays on the heading-2 role.",
    "- h3 and dt use the compact 14px/--type-compact-size projection at weight 600, with tight h2 leading (1.3) and 0em tracking.",
    "- Inline code and code blocks use --font-mono at the body-2 size.",
    "- body-1 prose measure is --measure-body: 40em (520px).",
    "- SalienceTier maps as focal->heading-1, primary->heading-2, secondary->body-1, supporting/metadata->body-2.",
    "- Caption and supporting text use body-2 13px with --color-ink-secondary.",
    "- Guardrail id: typography-roles. Static check: tools/typography-check.ts. Runtime check: design:gate.",
    "- Rendered tuples must match a role exactly. strong, b, h3, dt, .toc items, primary CTA labels, and selected demo tabs may use weight 600 with the surrounding role size, leading, and tracking.",
    "",
  ].join("\n");

  return {
    "rules.json": stableStringify(rulesJson),
    "llms.txt": `${llms}\n`,
  };
}

if (import.meta.main) {
  await generateAgentOutputs(AGENT_OUT);
}
