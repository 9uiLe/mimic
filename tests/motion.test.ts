import { describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { scanAstroMotion, scanScriptMotion } from "../tools/ast-scan";
import { checkMotion, scanMotionCss } from "../tools/motion-check";
import { ROOT } from "../tools/paths";

describe("motion duration scanner", () => {
  test("repository CSS uses duration tokens outside reduced-motion", async () => {
    expect(await checkMotion()).toEqual([]);
    const css = await readFile(join(ROOT, "site/src/styles/global.css"), "utf8");
    expect(css).toContain("var(--duration-slow)");
    expect(css).toContain("var(--duration-fast)");
    expect(css).toContain("--duration-fast: 0ms;");
    expect(css).toContain("--duration-slow: 0ms;");
  });

  test("rejects raw transition durations outside reduced-motion", () => {
    expect(
      scanMotionCss("demo.css", ".sheet { transition: transform 220ms linear; }").length,
    ).toBeGreaterThan(0);
    expect(
      scanMotionCss(
        "demo.css",
        "@media (prefers-reduced-motion: reduce) { :root { --duration-fast: 0ms; } }",
      ),
    ).toEqual([]);
    expect(
      scanMotionCss("demo.css", ".sheet { transition: transform var(--duration-fast) ease; }"),
    ).toEqual([]);
    expect(
      scanMotionCss("demo.css", ".sheet { transition-delay: 80ms; animation-delay: 40ms; }").length,
    ).toBeGreaterThan(0);
  });

  test("rejects raw durations and delays in astro styles and tsx style objects", () => {
    const astro = scanAstroMotion(
      "Demo.astro",
      `---
      const ready = true;
      ---
      <style>
        .sheet { transition-duration: 220ms; animation-delay: 40ms; }
      </style>
      <div style="transition: transform 180ms ease"></div>
      <div style={{ animationDuration: "300ms", transitionDelay: "20ms" }}></div>`,
    );
    const astroCssIssues = astro.css.flatMap((block) => scanMotionCss("Demo.astro", block.css));
    expect(astroCssIssues.length).toBeGreaterThan(0);
    expect(astro.hits.some((hit) => /300ms|20ms/.test(hit.value))).toBe(true);

    const tsxHits = scanScriptMotion(
      "Demo.tsx",
      `export function Demo() {
        return <div style={{ transitionDuration: "220ms", animationDelay: "50ms" }} />;
      }`,
    );
    expect(tsxHits.some((hit) => hit.property === "transition-duration")).toBe(true);
    expect(tsxHits.some((hit) => hit.property === "animation-delay")).toBe(true);
  });
});
