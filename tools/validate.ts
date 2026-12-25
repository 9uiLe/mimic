import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { catalog, citations, completeThemes, glossary, rules } from "../content/index.ts";
import { PLATFORM_CODE_LANGUAGE, PLATFORM_IDS } from "../schema/ids.ts";
import {
  catalogThemeSchema,
  citationSchema,
  completeThemeSchema,
  glossaryTermSchema,
  ruleSchema,
} from "../schema/theme.ts";

const root = join(import.meta.dir, "..");
const errors: string[] = [];

function fail(message: string) {
  errors.push(message);
}

if (catalog.length !== 38) fail(`catalog must have 38 themes, got ${catalog.length}`);
const ids = new Set(catalog.map((theme) => theme.id));
if (ids.size !== 38) fail("catalog theme ids must be unique");

for (const theme of catalog) {
  const parsed = catalogThemeSchema.safeParse(theme);
  if (!parsed.success) fail(`catalog ${theme.id}: ${parsed.error.message}`);
  for (const platform of PLATFORM_IDS) {
    if (!theme.lanes[platform]) fail(`catalog ${theme.id} missing lane ${platform}`);
  }
}

const completeIds = catalog.filter((theme) => theme.status === "complete").map((theme) => theme.id);
const expectedComplete = ["01", "09", "17", "18", "37"];
if (completeIds.join(",") !== expectedComplete.join(",")) {
  fail(`complete themes must be ${expectedComplete.join(",")}, got ${completeIds.join(",")}`);
}

const glossaryIds = new Set(glossary.map((term) => term.id));
const citationIds = new Set(citations.map((item) => item.id));
const ruleIds = new Set(rules.map((rule) => rule.id));

for (const term of glossary) {
  const parsed = glossaryTermSchema.safeParse(term);
  if (!parsed.success) fail(`glossary ${term.id}: ${parsed.error.message}`);
  for (const related of term.related) {
    if (!glossaryIds.has(related)) fail(`glossary ${term.id} related missing ${related}`);
  }
  for (const sourceId of term.sourceIds) {
    if (!citationIds.has(sourceId)) fail(`glossary ${term.id} source missing ${sourceId}`);
  }
}

for (const citation of citations) {
  const parsed = citationSchema.safeParse(citation);
  if (!parsed.success) fail(`citation ${citation.id}: ${parsed.error.message}`);
  if (!citation.url.startsWith("https://")) fail(`citation ${citation.id} must be https`);
}

for (const rule of rules) {
  const parsed = ruleSchema.safeParse(rule);
  if (!parsed.success) fail(`rule ${rule.id}: ${parsed.error.message}`);
  if (!completeIds.includes(rule.themeId) && !ids.has(rule.themeId)) {
    fail(`rule ${rule.id} references unknown theme ${rule.themeId}`);
  }
  for (const sourceId of rule.sourceIds) {
    if (!citationIds.has(sourceId)) fail(`rule ${rule.id} source missing ${sourceId}`);
  }
}

for (const theme of completeThemes) {
  const parsed = completeThemeSchema.safeParse(theme);
  if (!parsed.success) fail(`theme ${theme.id}: ${parsed.error.message}`);
  const catalogTheme = catalog.find((item) => item.id === theme.id);
  if (!catalogTheme || catalogTheme.slug !== theme.slug) fail(`theme ${theme.id} slug mismatch`);
  for (const glossaryId of theme.glossaryIds) {
    if (!glossaryIds.has(glossaryId)) fail(`theme ${theme.id} glossary missing ${glossaryId}`);
  }
  for (const related of theme.relatedThemeIds) {
    if (!ids.has(related)) fail(`theme ${theme.id} related missing ${related}`);
  }
  for (const sourceId of theme.sourceIds) {
    if (!citationIds.has(sourceId)) fail(`theme ${theme.id} source missing ${sourceId}`);
  }
  for (const platform of PLATFORM_IDS) {
    const lane = theme.platforms[platform];
    const catalogRole = catalogTheme?.lanes[platform];
    if (lane.applicability === "not-applicable") {
      if (catalogRole !== "n/a") fail(`theme ${theme.id} ${platform} n/a mismatch`);
      if (!lane.notApplicableReason) fail(`theme ${theme.id} ${platform} needs n/a reason`);
    } else {
      if (catalogRole === "n/a") fail(`theme ${theme.id} ${platform} should be n/a`);
      const allowed = PLATFORM_CODE_LANGUAGE[platform];
      if (!allowed.includes(lane.codeExample.language)) {
        fail(
          `theme ${theme.id} ${platform} code language ${lane.codeExample.language} not allowed`,
        );
      }
    }
  }
  const demoDir = join(root, "content/themes", theme.slug, "demos");
  if (!existsSync(demoDir)) fail(`theme ${theme.id} missing demos dir`);
  else {
    const files = readdirSync(demoDir).filter((name) => name.endsWith(".tsx"));
    if (files.length < theme.demos.length)
      fail(`theme ${theme.id} demo files fewer than declared demos`);
    for (const file of files) {
      const source = readFileSync(join(demoDir, file), "utf8");
      if (!source.includes("demoContract")) fail(`${file} missing demoContract`);
      if (
        !source.includes('states: ["before", "after"]') &&
        !source.includes("states: ['before', 'after']")
      ) {
        fail(`${file} missing before/after contract`);
      }
      if (!source.includes("data-demo-state")) fail(`${file} missing data-demo-state`);
    }
  }
}

const queued = catalog.filter((theme) => theme.status === "queued");
if (queued.length !== 33) fail(`queued themes must be 33, got ${queued.length}`);

if (ruleIds.size !== rules.length) fail("rule ids must be unique");

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(
  `validate ok: ${catalog.length} themes, ${completeThemes.length} complete, ${glossary.length} terms, ${rules.length} rules`,
);
