import { readdir, readFile } from "node:fs/promises";
import { join, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { curriculum as defaultCatalog } from "../content/curriculum";
import { terms as defaultTerms } from "../content/glossary/terms";
import { rules as defaultRules } from "../content/guardrails/rules";
import { sources as defaultSources } from "../content/sources/sources";
import { platforms } from "../content/taxonomy";
import type { Curriculum, CurriculumCatalog } from "../schema/curriculum";
import { curriculumCatalogSchema, curriculumSchema } from "../schema/curriculum";
import type { GlossaryTerm } from "../schema/glossary";
import { glossarySchema, glossaryTermSchema } from "../schema/glossary";
import type { GuardrailRule } from "../schema/guardrail";
import { guardrailCatalogSchema, guardrailRuleSchema } from "../schema/guardrail";
import { THEME_SLUG_PATTERN } from "../schema/ids";
import type { Source } from "../schema/source";
import { sourceCatalogSchema, sourceSchema } from "../schema/source";
import type { CompleteTheme } from "../schema/theme";
import { completeThemeSchema } from "../schema/theme";
import { CONTENT } from "./paths";
import { checkScopedThemeCss } from "./theme-css";

export type DiscoveryIssue = { code: string; message: string };

export type ThemeDemoModule = {
  id: string;
  slug: string;
  file: string;
};

export type DiscoveredTheme = {
  slug: string;
  dir: string;
  theme: CompleteTheme;
  terms: GlossaryTerm[];
  sources: Source[];
  rules: GuardrailRule[];
  css: string | null;
};

export type ResolvedContent = {
  catalog: CurriculumCatalog;
  curriculum: Curriculum;
  themes: CompleteTheme[];
  terms: GlossaryTerm[];
  sources: Source[];
  rules: GuardrailRule[];
  platforms: typeof platforms;
  demos: ThemeDemoModule[];
  discovered: DiscoveredTheme[];
};

export type DiscoverOptions = {
  contentRoot?: string;
  catalog?: unknown;
  coreTerms?: GlossaryTerm[];
  coreSources?: Source[];
  coreRules?: GuardrailRule[];
};

export class DiscoveryError extends Error {
  readonly issues: DiscoveryIssue[];

  constructor(issues: DiscoveryIssue[]) {
    super(issues.map((issue) => `${issue.code}: ${issue.message}`).join("\n"));
    this.name = "DiscoveryError";
    this.issues = issues;
  }
}

let defaultDiscovery: Promise<{ content: ResolvedContent; issues: DiscoveryIssue[] }> | undefined;

function isDefaultDiscoverOptions(options: DiscoverOptions): boolean {
  return (
    options.contentRoot === undefined &&
    options.catalog === undefined &&
    options.coreTerms === undefined &&
    options.coreSources === undefined &&
    options.coreRules === undefined
  );
}

export function resetDiscoverCache(): void {
  defaultDiscovery = undefined;
}

export async function discoverContent(options: DiscoverOptions = {}): Promise<ResolvedContent> {
  const result = await tryDiscoverContent(options);
  if (result.issues.length) throw new DiscoveryError(result.issues);
  return result.content;
}

export async function tryDiscoverContent(
  options: DiscoverOptions = {},
): Promise<{ content: ResolvedContent; issues: DiscoveryIssue[] }> {
  if (!isDefaultDiscoverOptions(options)) return discoverUncached(options);
  defaultDiscovery ??= discoverUncached(options).catch((error: unknown) => {
    defaultDiscovery = undefined;
    throw error;
  });
  return defaultDiscovery;
}

async function discoverUncached(
  options: DiscoverOptions = {},
): Promise<{ content: ResolvedContent; issues: DiscoveryIssue[] }> {
  const issues: DiscoveryIssue[] = [];
  const contentRoot = options.contentRoot ?? CONTENT;
  const incomingCatalog = options.catalog ?? defaultCatalog;
  const coreTerms = options.coreTerms ?? defaultTerms;
  const coreSources = options.coreSources ?? defaultSources;
  const coreRules = options.coreRules ?? defaultRules;

  const incomingCatalogResult = curriculumCatalogSchema.safeParse(incomingCatalog);
  if (!incomingCatalogResult.success) {
    issues.push({ code: "schema.catalog", message: incomingCatalogResult.error.message });
    return { issues, content: emptyResolvedContent() };
  }
  const catalog = incomingCatalogResult.data;

  const catalogBySlug = new Map(catalog.themes.map((theme) => [theme.slug, theme]));
  const catalogIds = catalog.themes.map((theme) => theme.id);
  const catalogSlugs = catalog.themes.map((theme) => theme.slug);
  if (new Set(catalogIds).size !== catalogIds.length) {
    issues.push({ code: "catalog.dup-id", message: "Curriculum catalog has duplicate theme ids" });
  }
  if (new Set(catalogSlugs).size !== catalogSlugs.length) {
    issues.push({
      code: "catalog.dup-slug",
      message: "Curriculum catalog has duplicate theme slugs",
    });
  }
  for (const theme of catalog.themes) {
    if (!theme.slug.startsWith(`${theme.id}-`)) {
      issues.push({
        code: "catalog.slug",
        message: `Catalog theme ${theme.id} slug ${theme.slug} must start with the id`,
      });
    }
  }

  const slugs = await listThemeDirs(contentRoot);
  const discovered: DiscoveredTheme[] = [];
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();

  for (const slug of slugs) {
    if (!THEME_SLUG_PATTERN.test(slug)) {
      issues.push({
        code: "theme.dir-name",
        message: `Theme directory ${slug} must match NN-kebab-slug`,
      });
      continue;
    }
    const dir = join(contentRoot, "themes", slug);
    const themePath = join(dir, "theme.ts");
    let themeModule: { theme?: CompleteTheme };
    try {
      themeModule = (await import(pathToFileURL(themePath).href)) as { theme?: CompleteTheme };
    } catch (error) {
      issues.push({
        code: "theme.missing",
        message: `Theme directory ${slug} must export theme.ts (${error instanceof Error ? error.message : "import failed"})`,
      });
      continue;
    }
    if (!themeModule.theme) {
      issues.push({ code: "theme.export", message: `${slug}/theme.ts must export const theme` });
      continue;
    }
    const parsed = completeThemeSchema.safeParse(themeModule.theme);
    if (!parsed.success) {
      issues.push({ code: "schema.theme", message: `${slug}: ${parsed.error.message}` });
      continue;
    }
    const theme = parsed.data;
    if (theme.slug !== slug) {
      issues.push({
        code: "theme.slug-mismatch",
        message: `${slug}/theme.ts slug ${theme.slug} must match the directory name`,
      });
    }
    if (theme.id !== slug.slice(0, 2)) {
      issues.push({
        code: "theme.id-mismatch",
        message: `${slug}/theme.ts id ${theme.id} must match the directory prefix`,
      });
    }
    if (seenIds.has(theme.id) || seenSlugs.has(theme.slug)) {
      issues.push({
        code: "theme.dup",
        message: `Duplicate discovered theme ${theme.id} / ${theme.slug}`,
      });
    }
    seenIds.add(theme.id);
    seenSlugs.add(theme.slug);

    const catalogTheme = catalogBySlug.get(slug);
    if (!catalogTheme) {
      issues.push({
        code: "theme.uncatalogued",
        message: `Discovered theme ${slug} is missing from content/curriculum.ts`,
      });
    } else {
      if (catalogTheme.id !== theme.id || catalogTheme.category !== theme.category) {
        issues.push({
          code: "theme.catalog-mismatch",
          message: `${slug} id/category must match the curriculum catalog`,
        });
      }
      if (catalogTheme.title.ja !== theme.title.ja || catalogTheme.title.en !== theme.title.en) {
        issues.push({
          code: "theme.catalog-mismatch",
          message: `${slug} title must match the curriculum catalog`,
        });
      }
    }

    const terms = await loadOptionalArray(dir, "glossary.ts", "terms", glossaryTermSchema, issues);
    const sources = await loadOptionalArray(dir, "sources.ts", "sources", sourceSchema, issues);
    const rules = await loadOptionalArray(
      dir,
      "guardrails.ts",
      "rules",
      guardrailRuleSchema,
      issues,
    );
    const css = await readOptionalFile(join(dir, "styles.css"));
    if (css !== null) {
      issues.push(...checkScopedThemeCss(slug, css));
    }

    const demoIds = new Set<string>();
    for (const demo of theme.demos) {
      if (demoIds.has(demo.id)) {
        issues.push({
          code: "demo.dup",
          message: `${slug} declares duplicate demo id ${demo.id}`,
        });
      }
      demoIds.add(demo.id);
      if (!/^demos\/[A-Za-z0-9_-]+\.tsx$/.test(demo.file)) {
        issues.push({
          code: "demo.path",
          message: `${slug} demo ${demo.id} file must match demos/[A-Za-z0-9_-]+.tsx`,
        });
        continue;
      }
      const resolvedDemo = resolve(dir, demo.file);
      const demosRoot = resolve(dir, "demos");
      if (resolvedDemo !== demosRoot && !resolvedDemo.startsWith(`${demosRoot}${sep}`)) {
        issues.push({
          code: "demo.path",
          message: `${slug} demo ${demo.id} file must stay under demos/`,
        });
        continue;
      }
      try {
        await readFile(resolvedDemo, "utf8");
      } catch (error) {
        if (!isEnoent(error)) throw error;
        issues.push({
          code: "demo.missing",
          message: `${slug} is missing declared demo ${demo.file}`,
        });
      }
    }

    const declaredDemoFiles = new Set(theme.demos.map((demo) => demo.file));
    try {
      const demoEntries = await readdir(join(dir, "demos"), { withFileTypes: true });
      for (const entry of demoEntries) {
        if (!entry.isFile() || !entry.name.endsWith(".tsx")) continue;
        const file = `demos/${entry.name}`;
        if (!declaredDemoFiles.has(file)) {
          issues.push({
            code: "demo.orphan",
            message: `${slug} demo ${file} is not declared in theme.ts`,
          });
        }
      }
    } catch (error) {
      if (!isEnoent(error)) throw error;
      issues.push({
        code: "demo.missing",
        message: `${slug} must keep demo modules under demos/`,
      });
    }

    discovered.push({ slug, dir, theme, terms, sources, rules, css });
  }

  discovered.sort((a, b) => a.theme.id.localeCompare(b.theme.id));

  const terms = mergeById(
    "glossary",
    coreTerms,
    discovered.map((item) => ({ origin: item.slug, items: item.terms })),
    issues,
  );
  const sources = mergeById(
    "source",
    coreSources,
    discovered.map((item) => ({ origin: item.slug, items: item.sources })),
    issues,
  );
  const rules = mergeById(
    "rule",
    coreRules,
    discovered.map((item) => ({ origin: item.slug, items: item.rules })),
    issues,
  );

  const glossaryResult = glossarySchema.safeParse(terms);
  if (!glossaryResult.success) {
    issues.push({ code: "schema.glossary", message: glossaryResult.error.message });
  }
  const sourcesResult = sourceCatalogSchema.safeParse(sources);
  if (!sourcesResult.success) {
    issues.push({ code: "schema.sources", message: sourcesResult.error.message });
  }
  const rulesResult = guardrailCatalogSchema.safeParse(rules);
  if (!rulesResult.success) {
    issues.push({ code: "schema.rules", message: rulesResult.error.message });
  }

  const completeSlugs = new Set(discovered.map((item) => item.slug));
  const resolvedCurriculum: Curriculum = {
    hub: catalog.hub,
    categories: catalog.categories,
    themes: catalog.themes.map((theme) =>
      completeSlugs.has(theme.slug)
        ? { ...theme, status: "complete" as const }
        : { ...theme, status: "planned" as const },
    ),
  };
  const curriculumResult = curriculumSchema.safeParse(resolvedCurriculum);
  if (!curriculumResult.success) {
    issues.push({ code: "schema.curriculum", message: curriculumResult.error.message });
  }

  const demos: ThemeDemoModule[] = [];
  const demoIds = new Set<string>();
  for (const item of discovered) {
    for (const demo of item.theme.demos) {
      if (demoIds.has(demo.id)) {
        issues.push({
          code: "demo.dup",
          message: `Duplicate demo id ${demo.id} across themes`,
        });
      }
      demoIds.add(demo.id);
      demos.push({ id: demo.id, slug: item.slug, file: demo.file });
    }
  }

  return {
    issues,
    content: {
      catalog,
      curriculum: resolvedCurriculum,
      themes: discovered.map((item) => item.theme),
      terms,
      sources,
      rules,
      platforms,
      demos,
      discovered,
    },
  };
}

function emptyResolvedContent(): ResolvedContent {
  const hub = {
    title: "",
    summary: "",
    audience: "",
    pillars: ["", "", "", ""] as [string, string, string, string],
  };
  return {
    catalog: { hub, categories: [], themes: [] },
    curriculum: { hub, categories: [], themes: [] },
    themes: [],
    terms: [],
    sources: [],
    rules: [],
    platforms,
    demos: [],
    discovered: [],
  };
}

export async function listThemeDirs(contentRoot = CONTENT): Promise<string[]> {
  const dir = join(contentRoot, "themes");
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
  } catch (error) {
    if (!isEnoent(error)) throw error;
    return [];
  }
}

function isEnoent(error: unknown): boolean {
  return Boolean(error && typeof error === "object" && "code" in error && error.code === "ENOENT");
}

function mergeById<T extends { id: string }>(
  kind: string,
  core: T[],
  extras: Array<{ origin: string; items: T[] }>,
  issues: DiscoveryIssue[],
): T[] {
  const merged: T[] = [];
  const seen = new Map<string, string>();
  for (const item of core) {
    if (seen.has(item.id)) {
      issues.push({
        code: `${kind}.dup`,
        message: `Duplicate core ${kind} id ${item.id}`,
      });
      continue;
    }
    seen.set(item.id, "core");
    merged.push(item);
  }
  for (const extra of extras) {
    for (const item of extra.items) {
      const previous = seen.get(item.id);
      if (previous) {
        issues.push({
          code: `${kind}.dup`,
          message: `Duplicate ${kind} id ${item.id} in ${extra.origin} (already in ${previous})`,
        });
        continue;
      }
      seen.set(item.id, extra.origin);
      merged.push(item);
    }
  }
  return merged;
}

async function loadOptionalArray<T>(
  dir: string,
  file: string,
  exportName: string,
  schema: {
    safeParse: (
      value: unknown,
    ) => { success: true; data: T } | { success: false; error: { message: string } };
  },
  issues: DiscoveryIssue[],
): Promise<T[]> {
  const path = join(dir, file);
  const source = await readOptionalFile(path);
  if (source === null) return [];
  try {
    const mod = (await import(pathToFileURL(path).href)) as Record<string, unknown>;
    const value = mod[exportName];
    if (!Array.isArray(value)) {
      issues.push({
        code: "theme.export",
        message: `${path} must export const ${exportName}`,
      });
      return [];
    }
    const items: T[] = [];
    for (const entry of value) {
      const parsed = schema.safeParse(entry);
      if (!parsed.success) {
        issues.push({
          code: "schema.theme-colocate",
          message: `${path}: ${parsed.error.message}`,
        });
        continue;
      }
      items.push(parsed.data);
    }
    return items;
  } catch (error) {
    issues.push({
      code: "theme.colocate",
      message: `${path} failed to load (${error instanceof Error ? error.message : "import failed"})`,
    });
    return [];
  }
}

async function readOptionalFile(path: string): Promise<string | null> {
  try {
    return await readFile(path, "utf8");
  } catch (error) {
    if (!isEnoent(error)) throw error;
    return null;
  }
}
