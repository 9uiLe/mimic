import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { crapDomain } from "../content/crap";
import {
  ARCHETYPES,
  AXIS_CONTRACTS,
  COUPLING_LEVELS,
  type CrapIssue,
  isArchetype,
  isCouplingLevel,
  layoutNodeSchema,
  POLARITIES,
  SALIENCE_TIERS,
} from "../schema/crap";
import { validateArchetypeSlots, validateLayoutTree } from "../schema/layout";
import { compileCrapCss } from "./layout-compiler";
import { ROOT } from "./paths";

const TEMPLATE_ROOTS = ["site/src/pages", "site/src/layouts", "site/src/components"];
const FORBIDDEN_TEMPLATE =
  /--space-\d+|font-size\s*:|line-height\s*:|font-weight\s*:|letter-spacing\s*:|text-align\s*:|justify-content\s*:|align-items\s*:|align-content\s*:|place-items\s*:|place-content\s*:/;

export async function checkCrap(root = ROOT): Promise<CrapIssue[]> {
  const issues: CrapIssue[] = [];
  issues.push(...checkDomainCatalog());
  issues.push(...checkCompiledCss());
  issues.push(...(await checkTemplates(root)));
  issues.push(...(await checkCanonicalLayouts(root)));
  return issues;
}

function checkDomainCatalog(): CrapIssue[] {
  const issues: CrapIssue[] = [];
  if (crapDomain.proximity.coupling.length !== COUPLING_LEVELS.length) {
    issues.push({ code: "crap.domain", message: "Coupling catalog is incomplete" });
  }
  if (crapDomain.contrast.salience.length !== SALIENCE_TIERS.length) {
    issues.push({ code: "crap.domain", message: "Salience catalog is incomplete" });
  }
  if (crapDomain.contrast.polarity.length !== POLARITIES.length) {
    issues.push({ code: "crap.domain", message: "Polarity catalog is incomplete" });
  }
  if (crapDomain.alignment.axes.length !== AXIS_CONTRACTS.length) {
    issues.push({ code: "crap.domain", message: "Axis catalog is incomplete" });
  }
  if (crapDomain.repetition.archetypes.length !== ARCHETYPES.length) {
    issues.push({ code: "crap.domain", message: "Archetype catalog is incomplete" });
  }
  return issues;
}

function checkCompiledCss(): CrapIssue[] {
  const css = compileCrapCss();
  const issues: CrapIssue[] = [];
  for (const level of COUPLING_LEVELS) {
    if (!css.includes(`[data-coupling="${level}"]`)) {
      issues.push({ code: "crap.compiler", message: `Missing compiled coupling ${level}` });
    }
    if (!css.includes(`[data-inset="${level}"]`)) {
      issues.push({ code: "crap.compiler", message: `Missing compiled inset ${level}` });
    }
  }
  for (const tier of SALIENCE_TIERS) {
    if (!css.includes(`[data-salience="${tier}"]`)) {
      issues.push({ code: "crap.compiler", message: `Missing compiled salience ${tier}` });
    }
  }
  for (const axis of AXIS_CONTRACTS) {
    if (!css.includes(`[data-axis="${axis}"]`)) {
      issues.push({ code: "crap.compiler", message: `Missing compiled axis ${axis}` });
    }
  }
  return issues;
}

async function checkTemplates(root: string): Promise<CrapIssue[]> {
  const issues: CrapIssue[] = [];
  const files: string[] = [];
  for (const scanRoot of TEMPLATE_ROOTS) {
    await walk(join(root, scanRoot), files);
  }
  for (const file of files) {
    const source = await readFile(file, "utf8");
    const rel = relative(root, file);
    if (FORBIDDEN_TEMPLATE.test(source)) {
      issues.push({
        code: "crap.template.adhoc",
        message: `${rel} contains ad-hoc spacing, font-size, or alignment choices`,
      });
    }
    const isPage = rel.endsWith(".astro") && rel.includes("/pages/");
    const hasScreenContract =
      source.includes("data-crap-screen") ||
      source.includes("BaseLayout") ||
      source.includes("CrapScreen");
    if (isPage && !hasScreenContract) {
      issues.push({
        code: "crap.template.screen",
        message: `${rel} must render through the CRAP screen contract`,
      });
    }
  }
  return issues;
}

async function checkCanonicalLayouts(root: string): Promise<CrapIssue[]> {
  const issues: CrapIssue[] = [];
  const dir = join(root, "content/layouts");
  try {
    const entries = await readdir(dir);
    for (const name of entries.filter((entry) => entry.endsWith(".json"))) {
      const raw = JSON.parse(await readFile(join(dir, name), "utf8")) as unknown;
      const parsed = layoutNodeSchema.safeParse(raw);
      if (!parsed.success) {
        issues.push({ code: "crap.ir", message: `${name}: ${parsed.error.message}` });
        continue;
      }
      issues.push(...validateLayoutTree(parsed.data, name));
    }
  } catch {
    issues.push({ code: "crap.ir", message: "content/layouts is required" });
  }
  return issues;
}

export function checkArchetypeMarkup(archetype: string, slots: string[]): CrapIssue[] {
  if (!isArchetype(archetype)) {
    return [{ code: "crap.repetition.archetype", message: `Unknown archetype ${archetype}` }];
  }
  return validateArchetypeSlots(archetype, slots);
}

export function checkCouplingAttr(value: string): CrapIssue[] {
  if (!isCouplingLevel(value)) {
    return [{ code: "crap.proximity.level", message: `Unknown coupling ${value}` }];
  }
  return [];
}

async function walk(dir: string, files: string[]): Promise<void> {
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(path, files);
        continue;
      }
      if (/\.(astro|ts|tsx|css)$/.test(path)) files.push(path);
    }
  } catch {
    return;
  }
}

if (import.meta.main) {
  const issues = await checkCrap();
  if (issues.length) {
    for (const issue of issues) console.error(`${issue.code}: ${issue.message}`);
    process.exit(1);
  }
  console.log("crap check passed");
}
