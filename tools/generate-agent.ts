import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { crapDomain } from "../content/crap";
import { INSET_PX } from "../schema/crap";
import { PLATFORM_IDS, type PlatformId } from "../schema/ids";
import { loadCompleteThemes, loadStaticContent } from "./load-content";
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
  const { curriculum, terms, rules, sources, platforms } = await loadStaticContent();
  const themes = await loadCompleteThemes();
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
    "- Then read the platform file that matches the implementation target.",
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
    "## Platforms",
    ...PLATFORM_IDS.map((id) => `- ${platforms[id].title}: /mimic/agent/${id}.md`),
    "",
    "## Glossary",
    `- /mimic/glossary/ (${terms.length} terms)`,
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
    "- Card and demo inset padding stays 16px. Outer article.demo padding is 0 so demo chrome uses a single 16px inset.",
    "- Guardrail id: spacing-scale. See /mimic/agent/rules.json and /mimic/guardrails/.",
    "",
    "## Compact typography",
    "- UI text uses 4 page roles: heading-1 26px/1.25/700/-0.02em (22px on viewports <= 640px), heading-2 20px/1.3/600/-0.01em (18px on <= 640px), body-1 15px/1.7/400/0em, body-2 13px/1.5/400/0.01em. Interactive [data-demo-id] stages isolate their own 22/17/14/13 demo baseline.",
    "- Rendered h2 elements use weight 700 to sharpen section hierarchy while other primary 20px text stays on the heading-2 role.",
    "- h3 and dt use the compact 16px/--type-compact-size projection at weight 600, with tight h2 leading (1.3) and 0em tracking.",
    "- Inline code and code blocks use --font-mono at the body-2 size.",
    "- body-1 prose measure is --measure-body: 40em (560px).",
    "- SalienceTier maps as focal->heading-1, primary->heading-2, secondary->body-1, supporting/metadata->body-2.",
    "- Caption and supporting text use body-2 13px with --color-ink-secondary.",
    "- Guardrail id: typography-roles. Static check: tools/typography-check.ts. Runtime check: design:gate.",
    "- Rendered tuples must match a role exactly. strong, b, h3, dt, and .toc items may use weight 600 with the surrounding role size, leading, and tracking.",
    "",
  ].join("\n");

  const files: Record<string, string> = {
    "rules.json": stableStringify(rulesJson),
    "llms.txt": `${llms}\n`,
  };

  for (const platform of PLATFORM_IDS) {
    files[`${platform}.md`] = renderPlatformGuardrails(
      platform,
      themes,
      rules,
      platforms[platform].title,
    );
  }

  return files;
}

function renderPlatformGuardrails(
  platform: PlatformId,
  themes: Awaited<ReturnType<typeof loadCompleteThemes>>,
  rules: Awaited<ReturnType<typeof loadStaticContent>>["rules"],
  title: string,
): string {
  const lines = [
    `# ${title} guardrails`,
    "",
    `Platform id: \`${platform}\``,
    "",
    "Generated from content/. Do not edit this file by hand.",
    "",
  ];

  for (const theme of themes) {
    const lane = theme.lanes[platform];
    const engineering = theme.platformEngineering[platform];
    lines.push(`## ${theme.id} ${theme.title.ja} (${theme.title.en})`);
    lines.push("");
    lines.push(`Page: /mimic/themes/${theme.slug}/`);
    lines.push("");
    if (lane.status === "not-applicable") {
      lines.push(`対象外: ${lane.reason}`);
      lines.push("");
      continue;
    }
    lines.push(`Role: ${lane.role}`);
    lines.push("");
    lines.push("Principles:");
    for (const item of lane.principles) lines.push(`- ${item}`);
    lines.push("");
    lines.push("Constraints:");
    for (const item of lane.constraints) lines.push(`- ${item}`);
    lines.push("");
    if (engineering.status === "applies") {
      lines.push(`Detection: ${engineering.detect}; autofix: ${engineering.autofix}`);
      lines.push(`Tools: ${engineering.tools.join(", ")}`);
      lines.push(`Why full automation fails: ${engineering.impossibleReason}`);
      lines.push("Guardrails:");
      for (const item of engineering.guardrails) lines.push(`- ${item}`);
      lines.push("");
      lines.push(`\`\`\`${engineering.codeExample.language}`);
      lines.push(engineering.codeExample.source);
      lines.push("```");
      lines.push("");
    }
  }

  const applicableRules = rules.filter((rule) => rule.platforms.includes(platform));
  lines.push("## Rules");
  lines.push("");
  for (const rule of applicableRules) {
    lines.push(
      `- \`${rule.id}\` (${rule.themeId}): ${rule.title} — detect ${rule.detect}, autofix ${rule.autofix}`,
    );
  }
  lines.push("");
  return lines.join("\n");
}

if (import.meta.main) {
  await generateAgentOutputs(AGENT_OUT);
}
