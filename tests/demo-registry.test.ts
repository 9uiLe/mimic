import { describe, expect, test } from "bun:test";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { curriculum } from "../content/curriculum";
import { terms as coreTerms } from "../content/glossary/terms";
import { rules as coreRules } from "../content/guardrails/rules";
import { sources as coreSources } from "../content/sources/sources";
import { discoverContent, tryDiscoverContent } from "../tools/discover";
import { CONTENT, ROOT } from "../tools/paths";

describe("demo registry bidirectionality", () => {
  test("discovered themes, demo files, DemoHost, and the auto registry stay aligned", async () => {
    const content = await discoverContent();
    const declared = content.themes.flatMap((theme) =>
      theme.demos.map((demo) => `${theme.slug}:${demo.id}:${demo.file}`),
    );
    const discovered = content.demos.map((demo) => `${demo.slug}:${demo.id}:${demo.file}`);
    expect(discovered.sort()).toEqual(declared.sort());

    const files: string[] = [];
    for (const theme of content.themes) {
      const entries = await readdir(join(CONTENT, "themes", theme.slug, "demos"));
      for (const entry of entries) {
        if (entry.endsWith(".tsx")) files.push(`${theme.slug}:demos/${entry}`);
      }
    }
    expect(files.sort()).toEqual(
      content.themes
        .flatMap((theme) => theme.demos.map((demo) => `${theme.slug}:${demo.file}`))
        .sort(),
    );

    const host = await readFile(join(ROOT, "site/src/components/DemoHost.tsx"), "utf8");
    const registry = await readFile(join(ROOT, "site/src/lib/demo-registry.ts"), "utf8");
    const manifest = await readFile(join(ROOT, "site/src/lib/demo-manifest.ts"), "utf8");
    const page = await readFile(join(ROOT, "site/src/pages/themes/[slug].astro"), "utf8");
    expect(host).toContain("themeSlug");
    expect(host).toContain("demoFile");
    expect(host).toContain("loadDemo");
    expect(host).toContain("demoComponents.delete(key)");
    expect(host).not.toContain("theme.ts");
    expect(registry).toContain("import.meta.glob");
    expect(registry).toContain("eager: false");
    expect(registry).toContain("content/themes/*/demos/*.tsx");
    expect(registry).not.toContain("theme.ts");
    expect(registry).not.toContain("eager: true");
    expect(manifest).toContain("content/themes/*/theme.ts");
    expect(manifest).toContain("eager: true");
    expect(manifest).toContain("is not declared");
    expect(manifest).toContain("Missing demo module");
    expect(page).toContain("assertDemoManifest");
    expect(page).toContain("themeSlug={theme.slug}");
    expect(page).toContain("demoFile={demo.file}");
  });

  test("missing declared demos and orphan demo files fail discovery", async () => {
    const catalogTheme = curriculum.themes.find((theme) => theme.slug === "02-crap-principles");
    if (!catalogTheme) throw new Error("catalog fixture theme 02 is required");

    const missingRoot = await mkdtemp(join(tmpdir(), "mimic-demo-missing-"));
    try {
      await writeFixture(missingRoot, catalogTheme, { writeDemo: false });
      const missing = await tryDiscoverContent({
        contentRoot: missingRoot,
        coreTerms,
        coreSources,
        coreRules,
      });
      expect(missing.issues.some((issue) => issue.code === "demo.missing")).toBe(true);
    } finally {
      await rm(missingRoot, { recursive: true, force: true });
    }

    const orphanRoot = await mkdtemp(join(tmpdir(), "mimic-demo-orphan-"));
    try {
      await writeFixture(orphanRoot, catalogTheme, { writeDemo: true, orphan: true });
      const orphan = await tryDiscoverContent({
        contentRoot: orphanRoot,
        coreTerms,
        coreSources,
        coreRules,
      });
      expect(orphan.issues.some((issue) => issue.code === "demo.orphan")).toBe(true);
    } finally {
      await rm(orphanRoot, { recursive: true, force: true });
    }
  });
});

async function writeFixture(
  contentRoot: string,
  theme: (typeof curriculum.themes)[number],
  options: { writeDemo: boolean; orphan?: boolean },
) {
  const dir = join(contentRoot, "themes", theme.slug);
  await mkdir(join(dir, "demos"), { recursive: true });
  await mkdir(join(dir, "platforms"), { recursive: true });
  await writeFile(
    join(dir, "theme.ts"),
    `export const theme = {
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
        file: "demos/FixtureDemo.tsx",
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
    };`,
  );
  if (options.writeDemo) {
    await writeFile(
      join(dir, "demos", "FixtureDemo.tsx"),
      `export default function FixtureDemo() {
        return <div data-demo-id="crap-fixture" data-demo-state="after"><button type="button">After</button></div>;
      }`,
    );
  }
  if (options.orphan) {
    await writeFile(
      join(dir, "demos", "OrphanDemo.tsx"),
      `export default function OrphanDemo() { return <div />; }`,
    );
  }
}
