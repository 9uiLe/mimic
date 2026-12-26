import { describe, expect, test } from "bun:test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { curriculum } from "../content/curriculum";
import { terms as coreTerms } from "../content/glossary/terms";
import { rules as coreRules } from "../content/guardrails/rules";
import { sources as coreSources } from "../content/sources/sources";
import { THEME_COUNT } from "../schema/ids";
import type { CatalogThemeMeta } from "../schema/theme";
import { discoverContent, tryDiscoverContent } from "../tools/discover";
import { checkScopedThemeCss } from "../tools/theme-css";

const catalogTheme = curriculum.themes.find((theme) => theme.slug === "02-crap-principles");
if (!catalogTheme) throw new Error("catalog fixture theme 02 is required");

describe("theme auto-discovery", () => {
  test("discovers implemented themes from content/themes", async () => {
    const content = await discoverContent();
    const slugs = content.themes.map((theme) => theme.slug);
    for (const slug of [
      "01-visual-hierarchy",
      "09-mobile-touch-thumb-zone",
      "17-accessibility",
      "18-multi-platform",
      "37-constraint-layout-responsive",
    ]) {
      expect(slugs).toContain(slug);
    }
    expect(content.demos.length).toBe(content.themes.flatMap((theme) => theme.demos).length);
  });

  test("derives complete status from a temp theme directory", async () => {
    const root = await mkdtemp(join(tmpdir(), "mimic-discover-"));
    try {
      await writeThemeFixture(root, catalogTheme);
      const result = await tryDiscoverContent({
        contentRoot: root,
        coreTerms,
        coreSources,
        coreRules,
      });
      expect(result.issues).toEqual([]);
      expect(result.content.themes).toHaveLength(1);
      expect(result.content.curriculum.themes.find((theme) => theme.id === "02")?.status).toBe(
        "complete",
      );
      expect(result.content.curriculum.themes.find((theme) => theme.id === "01")?.status).toBe(
        "planned",
      );
      expect(
        result.content.curriculum.themes.filter((theme) => theme.status === "complete").length +
          result.content.curriculum.themes.filter((theme) => theme.status === "planned").length,
      ).toBe(THEME_COUNT);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  test("merges colocated glossary terms and sources", async () => {
    const root = await mkdtemp(join(tmpdir(), "mimic-merge-"));
    try {
      await writeThemeFixture(root, catalogTheme, {
        glossary: `export const terms = [{
        id: "crap-fixture-term",
        ja: "テスト用語",
        en: "Fixture Term",
        definition: "自動発見の結合を確認するための用語。",
        relatedIds: [],
        themeIds: ["02"],
      }];`,
        sources: `export const sources = [{
        id: "crap-fixture-source",
        title: "Fixture Source",
        publisher: "mimic tests",
        url: "https://example.com/crap-fixture",
        accessed: "2026-12-26",
      }];`,
      });
      const result = await tryDiscoverContent({
        contentRoot: root,
        coreTerms,
        coreSources,
        coreRules,
      });
      expect(result.issues).toEqual([]);
      expect(result.content.terms.some((term) => term.id === "crap-fixture-term")).toBe(true);
      expect(result.content.sources.some((source) => source.id === "crap-fixture-source")).toBe(
        true,
      );
      expect(result.content.terms.some((term) => term.id === "visual-hierarchy")).toBe(true);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  test("discovers a catalog theme against its declared category", async () => {
    const upcoming = curriculum.themes.find((theme) => theme.id === "53");
    if (!upcoming) throw new Error("catalog theme 53 is required");
    const root = await mkdtemp(join(tmpdir(), "mimic-category-theme-"));
    try {
      await writeThemeFixture(root, upcoming);
      const result = await tryDiscoverContent({
        contentRoot: root,
        coreTerms,
        coreSources,
        coreRules,
      });
      expect(result.issues).toEqual([]);
      expect(result.content.curriculum.themes.find((theme) => theme.id === "53")?.status).toBe(
        "complete",
      );
      expect(result.content.curriculum.themes.find((theme) => theme.id === "53")?.category).toBe(
        upcoming.category,
      );
      expect(result.content.curriculum.categories).toHaveLength(curriculum.categories.length);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  test("discovers a designEngineering theme when the block is present", async () => {
    const upcoming = curriculum.themes.find((theme) => theme.id === "59");
    if (!upcoming) throw new Error("catalog theme 59 is required");
    const root = await mkdtemp(join(tmpdir(), "mimic-design-engineering-"));
    try {
      await writeThemeFixture(root, upcoming, { designEngineering: true });
      const result = await tryDiscoverContent({
        contentRoot: root,
        coreTerms,
        coreSources,
        coreRules,
      });
      expect(result.issues).toEqual([]);
      expect(result.content.curriculum.themes.find((theme) => theme.id === "59")?.status).toBe(
        "complete",
      );
      expect(result.content.curriculum.themes.find((theme) => theme.id === "59")?.category).toBe(
        upcoming.category,
      );
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  test("rejects duplicate glossary and source ids", async () => {
    const root = await mkdtemp(join(tmpdir(), "mimic-dup-"));
    try {
      await writeThemeFixture(root, catalogTheme, {
        glossary: `export const terms = [{
        id: "visual-hierarchy",
        ja: "重複",
        en: "Duplicate",
        definition: "コア用語と衝突する。",
        relatedIds: [],
        themeIds: ["02"],
      }];`,
        sources: `export const sources = [{
        id: "wcag-22",
        title: "Duplicate WCAG",
        publisher: "mimic tests",
        url: "https://example.com/duplicate-wcag",
        accessed: "2026-12-26",
      }];`,
      });
      const result = await tryDiscoverContent({
        contentRoot: root,
        coreTerms,
        coreSources,
        coreRules,
      });
      expect(result.issues.some((issue) => issue.code === "glossary.dup")).toBe(true);
      expect(result.issues.some((issue) => issue.code === "source.dup")).toBe(true);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  test("rejects demo.file path traversal and names outside demos/*.tsx", async () => {
    const root = await mkdtemp(join(tmpdir(), "mimic-demo-path-"));
    try {
      await writeThemeFixture(root, catalogTheme, { demoFile: "demos/../theme.ts" });
      const traversal = await tryDiscoverContent({
        contentRoot: root,
        coreTerms,
        coreSources,
        coreRules,
      });
      expect(traversal.issues.some((issue) => issue.code === "demo.path")).toBe(true);

      await writeThemeFixture(root, catalogTheme, { demoFile: "demos/nested/FixtureDemo.tsx" });
      const nested = await tryDiscoverContent({
        contentRoot: root,
        coreTerms,
        coreSources,
        coreRules,
      });
      expect(nested.issues.some((issue) => issue.code === "demo.path")).toBe(true);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  test("rejects unscoped or unsafe theme CSS", () => {
    expect(checkScopedThemeCss("02-crap-principles", ".card { color: red; }")).toEqual([
      {
        code: "css.unscoped",
        message:
          '02-crap-principles styles.css selector must start with [data-theme="02-crap-principles"]: .card',
      },
    ]);
    expect(
      checkScopedThemeCss(
        "02-crap-principles",
        '@import "https://example.com/x.css"; [data-theme="02-crap-principles"] .ok { color: inherit; }',
      ).some((issue) => issue.code === "css.unsafe"),
    ).toBe(true);
    expect(
      checkScopedThemeCss(
        "02-crap-principles",
        '[data-theme="02-crap-principles"] .ok { color: inherit; }',
      ),
    ).toEqual([]);
  });
});

async function writeThemeFixture(
  contentRoot: string,
  theme: CatalogThemeMeta,
  extras: {
    glossary?: string;
    sources?: string;
    css?: string;
    demoFile?: string;
    designEngineering?: boolean;
  } = {},
) {
  const dir = join(contentRoot, "themes", theme.slug);
  await mkdir(join(dir, "demos"), { recursive: true });
  await mkdir(join(dir, "platforms"), { recursive: true });
  await writeFile(
    join(dir, "theme.ts"),
    themeModuleSource(theme, extras.demoFile, extras.designEngineering === true),
  );
  await writeFile(
    join(dir, "demos", "FixtureDemo.tsx"),
    `export default function FixtureDemo() {
      return (
        <div data-demo-id="crap-fixture" data-demo-state="after">
          <button type="button">Before</button>
          <button type="button">After</button>
        </div>
      );
    }`,
  );
  if (extras.glossary) await writeFile(join(dir, "glossary.ts"), extras.glossary);
  if (extras.sources) await writeFile(join(dir, "sources.ts"), extras.sources);
  if (extras.css) await writeFile(join(dir, "styles.css"), extras.css);
}

function themeModuleSource(
  theme: CatalogThemeMeta,
  demoFile = "demos/FixtureDemo.tsx",
  designEngineering = false,
): string {
  const engineeringBlock = designEngineering
    ? `designEngineering: {
      verdict: "partial",
      summary: "fixture design engineering",
      definitions: [{ term: "fixture", meaning: "fixture meaning" }],
      codeExample: { language: "typescript", title: "ex", source: "export const n = 1;" },
      boundary: { computable: ["size"], humanJudgment: ["tone"] },
    },`
    : "";
  return `export const theme = {
    id: ${JSON.stringify(theme.id)},
    slug: ${JSON.stringify(theme.slug)},
    status: "complete",
    category: ${JSON.stringify(theme.category)},
    title: ${JSON.stringify(theme.title)},
    summary: ${JSON.stringify(theme.summary)},
    tldr: { lead: "fixture lead", body: "fixture body for discovery tests." },
    sharedPrinciples: ["fixture principle"],
    termIds: ["visual-hierarchy", "focal-point", "scannability"],
    demos: [{
      id: "crap-fixture",
      title: "Fixture demo",
      caption: "Temp-dir demo used only by discovery tests.",
      file: ${JSON.stringify(demoFile)},
      hasBeforeAfter: true,
      keyboardOperable: true,
      respectsReducedMotion: true,
    }],
    mechanism: {
      problem: "fixture problem",
      cognitiveOrStructural: "fixture mechanism",
      whyItSolves: "fixture reason",
      practicalPrinciples: "fixture practice",
    },
    engineering: {
      conclusion: "fixture conclusion",
      detectability: "partial",
      autofix: "impossible",
      checks: [
        { target: "a", detect: "possible", autofix: "impossible", tools: ["test"], notes: "n" },
        { target: "b", detect: "possible", autofix: "impossible", tools: ["test"], notes: "n" },
        { target: "c", detect: "impossible", autofix: "impossible", tools: ["test"], notes: "n" },
      ],
      rootCauses: ["cause one", "cause two"],
      realisticApproach: "fixture approach",
    },
    platformEngineering: {
      "web-desktop": {
        status: "applies",
        detect: "partial",
        autofix: "impossible",
        tools: ["test"],
        impossibleReason: "fixture",
        guardrails: ["keep contrast"],
        codeExample: { language: "html", title: "ex", source: "<p>ok</p>" },
      },
      "web-mobile": { status: "not-applicable", reason: "このフィクスチャではモバイル幅を対象外とします。" },
      ios: { status: "not-applicable", reason: "このフィクスチャでは iOS レーンを対象外とします。" },
      android: { status: "not-applicable", reason: "このフィクスチャでは Android を対象外とします。" },
    },
    lanes: {
      "web-desktop": {
        status: "applies",
        role: "applies",
        principles: ["p"],
        constraints: ["c"],
        interactions: ["i"],
        detectionNotes: "notes",
        sourceIds: ["nng-visual-hierarchy"],
      },
      "web-mobile": { status: "not-applicable", reason: "このフィクスチャではモバイル幅を対象外とします。" },
      ios: { status: "not-applicable", reason: "このフィクスチャでは iOS レーンを対象外とします。" },
      android: { status: "not-applicable", reason: "このフィクスチャでは Android を対象外とします。" },
    },
    checklist: ["one", "two", "three"],
    relatedThemeIds: ["01"],
    sourceIds: ["nng-visual-hierarchy", "wcag-contrast-minimum"],
    ${engineeringBlock}
  };
`;
}
