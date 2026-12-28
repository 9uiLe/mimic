import { access, readFile } from "node:fs/promises";
import { join } from "node:path";
import { curriculumSchema, flattenCategoryThemeIds } from "../schema/curriculum";
import { glossarySchema } from "../schema/glossary";
import { guardrailCatalogSchema } from "../schema/guardrail";
import { CATEGORY_COUNT, CATEGORY_IDS, PLATFORM_IDS, THEME_COUNT } from "../schema/ids";
import { sourceCatalogSchema } from "../schema/source";
import { completeThemeSchema } from "../schema/theme";
import { parseTokens } from "../schema/tokens";
import { getSharedAnalyzer } from "./ast-program";
import { checkComponents } from "./component-check";
import { checkCrap } from "./crap-check";
import { checkDemoContract } from "./demo-contract";
import { tryDiscoverContent } from "./discover";
import { checkThemeDemoFocusPreventScroll } from "./focus-scan";
import { checkGuardrails } from "./guardrail-check";
import { checkMotion } from "./motion-check";
import { CONTENT, ROOT } from "./paths";
import { findDuplicatePlatformMarkdown, type PlatformMarkdownDoc } from "./platform-markdown";
import { checkSpacing } from "./spacing-check";
import { checkTypography } from "./typography-check";

export type Issue = { code: string; message: string };

export async function validateAll(): Promise<Issue[]> {
  const issues: Issue[] = [];
  const discovered = await tryDiscoverContent();
  issues.push(...discovered.issues);
  const { curriculum, terms, rules, sources, themes, demos } = discovered.content;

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
      message: `Curriculum must register exactly ${THEME_COUNT} unique themes.`,
    });
  }
  const categoryIds = curriculum.categories.map((category) => category.id);
  if (
    new Set(categoryIds).size !== CATEGORY_COUNT ||
    curriculum.categories.length !== CATEGORY_COUNT
  ) {
    issues.push({
      code: "catalog.category-count",
      message: `Curriculum must register exactly ${CATEGORY_COUNT} unique categories.`,
    });
  }
  for (const categoryId of CATEGORY_IDS) {
    if (!categoryIds.includes(categoryId)) {
      issues.push({
        code: "catalog.category-missing",
        message: `Curriculum is missing category ${categoryId}.`,
      });
    }
  }
  const declaredIds = flattenCategoryThemeIds(curriculum.categories);
  if (new Set(declaredIds).size !== declaredIds.length) {
    issues.push({
      code: "catalog.category-dup",
      message: "Category themeIds must not contain duplicates.",
    });
  }
  if (declaredIds.join(",") !== ids.join(",")) {
    issues.push({
      code: "catalog.category-order",
      message: "Catalog themes must follow the declared category themeIds order.",
    });
  }
  const categoryByThemeId = new Map(
    curriculum.categories.flatMap((category) =>
      category.themeIds.map((themeId) => [themeId, category.id] as const),
    ),
  );
  for (const theme of curriculum.themes) {
    const assigned = categoryByThemeId.get(theme.id);
    if (!assigned) {
      issues.push({
        code: "catalog.theme-category",
        message: `Curriculum theme ${theme.id} is missing from category themeIds.`,
      });
    } else if (theme.category !== assigned) {
      issues.push({
        code: "catalog.theme-category",
        message: `Curriculum theme ${theme.id} category ${theme.category} must match ${assigned}.`,
      });
    }
  }
  const completeIds = curriculum.themes
    .filter((theme) => theme.status === "complete")
    .map((theme) => theme.id);
  const plannedCount = curriculum.themes.filter((theme) => theme.status === "planned").length;
  if (completeIds.length + plannedCount !== THEME_COUNT) {
    issues.push({
      code: "catalog.status-count",
      message: "complete + planned must equal THEME_COUNT",
    });
  }
  if (completeIds.length !== themes.length) {
    issues.push({
      code: "catalog.complete-count",
      message: "Derived complete themes must match discovered theme directories.",
    });
  }
  const discoveredIds = new Set(themes.map((theme) => theme.id));
  for (const id of completeIds) {
    if (!discoveredIds.has(id)) {
      issues.push({
        code: "catalog.complete-missing",
        message: `Complete theme ${id} was not discovered under content/themes/`,
      });
    }
  }
  const demoIds = demos.map((demo) => demo.id);
  if (new Set(demoIds).size !== demoIds.length) {
    issues.push({ code: "demo.dup", message: "Discovered demo ids must be unique" });
  }
  const themeDemoIds = themes.flatMap((theme) => theme.demos.map((demo) => demo.id)).sort();
  if (themeDemoIds.join(",") !== [...demoIds].sort().join(",")) {
    issues.push({
      code: "demo.registry",
      message: "Auto-discovered demos must match complete theme demo declarations",
    });
  }
  if (new Set(terms.map((term) => term.id)).size !== terms.length) {
    issues.push({ code: "glossary.dup", message: "Duplicate glossary ids" });
  }
  if (new Set(sources.map((source) => source.id)).size !== sources.length) {
    issues.push({ code: "source.dup", message: "Duplicate source ids" });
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

  const dirs = discovered.content.discovered.map((item) => item.slug);
  const platformDocs: PlatformMarkdownDoc[] = [];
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
        for (const issue of checkDemoContract(`${theme.slug}/${demo.file}`, source)) {
          issues.push({
            code: issue.code,
            message: `${demo.id}: ${issue.message}`,
          });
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
        platformDocs.push({ slug: theme.slug, platform, text: md, theme });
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
    if (!rules.some((rule) => rule.themeId === theme.id)) {
      issues.push({
        code: "rule.coverage",
        message: `${theme.slug} needs at least one guardrail rule in content/guardrails/rules.ts or content/themes/${theme.slug}/guardrails.ts`,
      });
    }
  }

  for (const message of findDuplicatePlatformMarkdown(platformDocs)) {
    issues.push({ code: "lane.md-duplicate", message });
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

  const analyzer = await getSharedAnalyzer(ROOT);
  const [spacingIssues, typographyIssues, crapIssues, motionIssues, guardrailResult, focusIssues] =
    await Promise.all([
      checkSpacing(ROOT, analyzer),
      checkTypography(ROOT, analyzer),
      checkCrap(),
      checkMotion(),
      checkGuardrails(ROOT, analyzer),
      checkThemeDemoFocusPreventScroll(ROOT, analyzer),
    ]);

  for (const issue of spacingIssues) {
    issues.push({
      code: "spacing.scale",
      message: `${issue.file}:${issue.line} ${issue.message}`,
    });
  }

  for (const issue of typographyIssues) {
    issues.push({
      code: "typography.roles",
      message: `${issue.file}:${issue.line} ${issue.message}`,
    });
  }

  for (const issue of crapIssues) {
    issues.push(issue);
  }

  for (const issue of await checkComponents(ROOT)) {
    const loc = issue.line ? `:${issue.line}` : "";
    issues.push({ code: issue.code, message: `${issue.file}${loc}: ${issue.message}` });
  }

  for (const issue of motionIssues) {
    issues.push({
      code: "motion.duration",
      message: `${issue.file}:${issue.line} ${issue.message}`,
    });
  }

  for (const issue of guardrailResult.issues) {
    issues.push({
      code: issue.code,
      message: `${issue.file}:${issue.line} ${issue.message}`,
    });
  }

  for (const issue of focusIssues) {
    issues.push({
      code: "demo.focus-prevent-scroll",
      message: issue.message,
    });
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
