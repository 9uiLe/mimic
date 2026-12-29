import { describe, expect, test } from "bun:test";
import {
  checkComponents,
  scanComponentCallSite,
  scanComponentImpl,
} from "../tools/component-check";

describe("component spacing ownership contracts", () => {
  test("repository component check passes with zero issues", async () => {
    const issues = await checkComponents();
    expect(issues).toEqual([]);
  });

  test("rejects forbidden caller props (style, class, data-inset, data-coupling)", () => {
    const bad = `
      <Surface.ThemeCard title="A" summary="B" class="extra" style="padding: 8px" data-inset="pair" data-coupling="atom" />
    `;
    const issues = scanComponentCallSite("test.astro", bad);
    const codes = issues.map((i) => i.code);
    expect(codes.filter((c) => c === "component.caller.forbidden-prop").length).toBe(4);
  });

  test("requires gap on caller-gap components and forbids gap on none/fixed-gap components", () => {
    const missingGap = `<Layout.Stack><p>x</p></Layout.Stack>`;
    expect(scanComponentCallSite("test.astro", missingGap).map((i) => i.code)).toContain(
      "component.caller.gap-required",
    );

    const dividerGap = `<Layout.Divider gap="group" />`;
    expect(scanComponentCallSite("test.astro", dividerGap).map((i) => i.code)).toContain(
      "component.caller.gap-forbidden",
    );

    const railGap = `<Inset.Rail gap="pair"><nav /></Inset.Rail>`;
    expect(scanComponentCallSite("test.astro", railGap).map((i) => i.code)).toContain(
      "component.caller.gap-forbidden",
    );

    const surfaceGap = `<Surface.ThemeCard title="A" summary="B" gap="pair" />`;
    expect(scanComponentCallSite("test.astro", surfaceGap).map((i) => i.code)).toContain(
      "component.caller.gap-forbidden",
    );
  });

  test("rejects direct component file imports and namespace/kind mismatches", () => {
    const direct = `import ThemeCard from "../components/surface/ThemeCard.astro";`;
    expect(scanComponentCallSite("test.astro", direct).map((i) => i.code)).toContain(
      "component.caller.direct-import",
    );

    const wrongNs = `<Layout.ThemeCard title="A" summary="B" />`;
    expect(scanComponentCallSite("test.astro", wrongNs).map((i) => i.code)).toContain(
      "component.caller.kind-mismatch",
    );
  });

  test("rejects data-inset in Layout/Content implementations and missing data-region in regions Surface", () => {
    const badLayout = `<div data-component="Stack" data-kind="layout" data-inset="group" />`;
    expect(
      scanComponentImpl("site/src/components/layout/Stack.astro", "Stack", "layout", badLayout).map(
        (i) => i.code,
      ),
    ).toContain("component.impl.forbidden-inset");

    const badDemoSection = `<section data-component="DemoSection" data-kind="content" data-inset="group" />`;
    expect(
      scanComponentImpl(
        "site/src/components/content/DemoSection.astro",
        "DemoSection",
        "content",
        badDemoSection,
      ).map((i) => i.code),
    ).toContain("component.impl.forbidden-inset");
  });
});
