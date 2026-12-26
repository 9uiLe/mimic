import { access, readFile } from "node:fs/promises";
import { join } from "node:path";
import { curriculumSchema } from "../schema/curriculum";
import { glossarySchema } from "../schema/glossary";
import { guardrailCatalogSchema } from "../schema/guardrail";
import { PILOT_THEME_IDS, PLATFORM_IDS, THEME_COUNT } from "../schema/ids";
import { sourceCatalogSchema } from "../schema/source";
import { completeThemeSchema } from "../schema/theme";
import { parseTokens } from "../schema/tokens";
import { checkCrap } from "./crap-check";
import { listThemeDirs, loadCompleteThemes, loadStaticContent } from "./load-content";
import { CONTENT, ROOT } from "./paths";
import { checkSpacing } from "./spacing-check";
import { checkTypography } from "./typography-check";

export type Issue = { code: string; message: string };

export async function validateAll(): Promise<Issue[]> {
  const issues: Issue[] = [];
  const { curriculum, terms, rules, sources } = loadStaticContent();

  const curriculumResult = curriculumSchema.safeParse(curriculum);
  if (!curriculumResult.success) {
    issues.push({ code: "schema.curriculum", message: curriculumResult.error.message });
  }
  const glossaryResult = glossarySchema.safeParse(terms);
  if (!glossaryResult.success) {
    issues.push({ code: "schema.glossary", message: glossaryResult.error.message });
  }
  const rulesResult = guardrailCatalogSchema.safeParse(rules);
  if (!rulesResult.success) {
    issues.push({ code: "schema.rules", message: rulesResult.error.message });
  }
  const sourcesResult = sourceCatalogSchema.safeParse(sources);
  if (!sourcesResult.success) {
    issues.push({ code: "schema.sources", message: sourcesResult.error.message });
  }

  const ids = curriculum.themes.map((theme) => theme.id);
  if (new Set(ids).size !== THEME_COUNT) {
    issues.push({
      code: "catalog.count",
      message: "Curriculum must register exactly 50 unique themes.",
    });
  }
  const completeIds = curriculum.themes
    .filter((theme) => theme.status === "complete")
    .map((theme) => theme.id);
  for (const id of PILOT_THEME_IDS) {
    if (!completeIds.includes(id)) {
      issues.push({ code: "catalog.pilot", message: `Pilot theme ${id} must be complete.` });
    }
  }
  if (completeIds.length !== PILOT_THEME_IDS.length) {
    issues.push({
      code: "catalog.complete-count",
      message: "Only the 5 pilot themes should be complete in this release.",
    });
  }

  const termIds = new Set(terms.map((term) => term.id));
  const sourceIds = new Set(sources.map((source) => source.id));
  const themeIds = new Set(ids);
  const ruleIds = new Set(rules.map((rule) => rule.id));

  for (const term of terms) {
    for (const related of term.relatedIds) {
      if (!termIds.has(related))
        issues.push({ code: "ref.term", message: `${term.id} related ${related} missing` });
    }
    for (const themeId of term.themeIds) {
      if (!themeIds.has(themeId))
        issues.push({ code: "ref.term-theme", message: `${term.id} theme ${themeId} missing` });
    }
  }

  for (const source of sources) {
    if (!source.url.startsWith("https://")) {
      issues.push({ code: "source.https", message: `${source.id} must use an https URL` });
    }
  }

  const themes = await loadCompleteThemes();
  const dirs = await listThemeDirs();
  for (const theme of themes) {
    const parsed = completeThemeSchema.safeParse(theme);
    if (!parsed.success) {
      issues.push({ code: "schema.theme", message: `${theme.slug}: ${parsed.error.message}` });
      continue;
    }
    if (!dirs.includes(theme.slug)) {
      issues.push({ code: "theme.dir", message: `Missing directory for ${theme.slug}` });
    }
    for (const termId of theme.termIds) {
      if (!termIds.has(termId))
        issues.push({ code: "ref.theme-term", message: `${theme.slug} term ${termId} missing` });
    }
    for (const sourceId of theme.sourceIds) {
      if (!sourceIds.has(sourceId))
        issues.push({
          code: "ref.theme-source",
          message: `${theme.slug} source ${sourceId} missing`,
        });
    }
    for (const related of theme.relatedThemeIds) {
      if (!themeIds.has(related))
        issues.push({ code: "ref.related", message: `${theme.slug} related ${related} missing` });
    }
    if (theme.demos.length < 1) {
      issues.push({ code: "pillar.demo", message: `${theme.slug} needs a demo` });
    }
    for (const demo of theme.demos) {
      const demoPath = join(CONTENT, "themes", theme.slug, demo.file);
      try {
        const source = await readFile(demoPath, "utf8");
        if (!/before/i.test(source) || !/after/i.test(source)) {
          issues.push({
            code: "demo.contract",
            message: `${demo.id} must contain Before and After states`,
          });
        }
        if (!source.includes("data-demo-id") || !source.includes("data-demo-state")) {
          issues.push({
            code: "demo.attrs",
            message: `${demo.id} must expose data-demo-id and data-demo-state`,
          });
        }
        if (!source.includes("<button") && !source.includes('role="tab"')) {
          issues.push({ code: "demo.keyboard", message: `${demo.id} must be keyboard operable` });
        }
      } catch {
        issues.push({ code: "demo.missing", message: `Missing demo file ${demo.file}` });
      }
    }
    for (const platform of PLATFORM_IDS) {
      const lane = theme.lanes[platform];
      const engineering = theme.platformEngineering[platform];
      const mdPath = join(CONTENT, "themes", theme.slug, "platforms", `${platform}.md`);
      try {
        const md = await readFile(mdPath, "utf8");
        if (md.trim().length < 40) {
          issues.push({ code: "lane.md", message: `${theme.slug} ${platform} markdown too short` });
        }
        if (lane.status === "not-applicable" && !/対象外/.test(md) && !/not applicable/i.test(md)) {
          issues.push({
            code: "lane.na-md",
            message: `${theme.slug} ${platform} n/a markdown must state 対象外`,
          });
        }
      } catch {
        issues.push({ code: "lane.md-missing", message: `Missing ${mdPath}` });
      }
      if (lane.status === "applies") {
        for (const sourceId of lane.sourceIds) {
          if (!sourceIds.has(sourceId)) {
            issues.push({
              code: "ref.lane-source",
              message: `${theme.slug} ${platform} source ${sourceId} missing`,
            });
          }
        }
      }
      if (lane.status === "not-applicable" && engineering.status !== "not-applicable") {
        issues.push({
          code: "lane.mismatch",
          message: `${theme.slug} ${platform} n/a lane must have n/a engineering`,
        });
      }
      if (lane.status === "applies" && engineering.status !== "applies") {
        issues.push({
          code: "lane.mismatch",
          message: `${theme.slug} ${platform} applies lane must have engineering`,
        });
      }
    }
    if (theme.checklist.length < 3) {
      issues.push({ code: "pillar.checklist", message: `${theme.slug} checklist incomplete` });
    }
  }

  for (const rule of rules) {
    if (!themeIds.has(rule.themeId))
      issues.push({ code: "ref.rule-theme", message: `${rule.id} theme missing` });
    if (!completeIds.includes(rule.themeId)) {
      issues.push({ code: "rule.planned", message: `${rule.id} belongs to a planned theme` });
    }
    for (const sourceId of rule.sourceIds) {
      if (!sourceIds.has(sourceId))
        issues.push({ code: "ref.rule-source", message: `${rule.id} source ${sourceId} missing` });
    }
    for (const platform of rule.platforms) {
      if (!rule.tools[platform]?.length) {
        issues.push({ code: "rule.tools", message: `${rule.id} missing tools for ${platform}` });
      }
    }
  }

  if (ruleIds.size !== rules.length) {
    issues.push({ code: "rule.dup", message: "Duplicate rule ids" });
  }

  for (const platform of PLATFORM_IDS) {
    try {
      await access(join(CONTENT, "platforms", `${platform}.md`));
    } catch {
      issues.push({ code: "platform.overview", message: `Missing platform overview ${platform}` });
    }
  }

  try {
    const raw = JSON.parse(
      await readFile(join(ROOT, "content/tokens/tokens.json"), "utf8"),
    ) as unknown;
    parseTokens(raw);
  } catch (error) {
    issues.push({
      code: "tokens.schema",
      message: error instanceof Error ? error.message : "DTCG tokens.json is required",
    });
  }

  for (const issue of await checkSpacing()) {
    issues.push({
      code: "spacing.scale",
      message: `${issue.file}:${issue.line} ${issue.message}`,
    });
  }

  for (const issue of await checkTypography()) {
    issues.push({
      code: "typography.roles",
      message: `${issue.file}:${issue.line} ${issue.message}`,
    });
  }

  for (const issue of await checkCrap()) {
    issues.push(issue);
  }

  return issues;
}

if (import.meta.main) {
  const issues = await validateAll();
  if (issues.length) {
    for (const issue of issues) console.error(`${issue.code}: ${issue.message}`);
    process.exit(1);
  }
  console.log("validation passed");
}
