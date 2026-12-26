import { describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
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
  });
});
