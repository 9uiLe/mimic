import { describe, expect, test } from "bun:test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadScanCorpus, resetScanCorpusCache } from "../tools/ast-scan";
import {
  checkThemeDemoFocusPreventScroll,
  needsFocusScan,
  scanFocusPreventScroll,
} from "../tools/focus-scan";
import { ROOT } from "../tools/paths";

async function writeScanFixture(root: string, source: string): Promise<void> {
  await mkdir(join(root, "site/src"), { recursive: true });
  await mkdir(join(root, "content"), { recursive: true });
  await mkdir(join(root, "tools"), { recursive: true });
  await writeFile(join(root, "site/src/fixture.ts"), source);
}

describe("scan corpus cache", () => {
  test("rescans a temporary root after files change", async () => {
    resetScanCorpusCache();
    const tmpRoot = await mkdtemp(join(tmpdir(), "mimic-scan-"));
    try {
      await writeScanFixture(tmpRoot, "export const version = 1;\n");
      const first = await loadScanCorpus(tmpRoot);
      expect(first.some((file) => file.source.includes("version = 1"))).toBe(true);

      await writeFile(join(tmpRoot, "site/src/fixture.ts"), "export const version = 2;\n");
      const second = await loadScanCorpus(tmpRoot);
      expect(second.some((file) => file.source.includes("version = 2"))).toBe(true);
      expect(second.some((file) => file.source.includes("version = 1"))).toBe(false);
    } finally {
      await rm(tmpRoot, { recursive: true, force: true });
    }
  });

  test("keeps the default ROOT corpus independent of a failed temporary scan", async () => {
    resetScanCorpusCache();
    const missing = join(tmpdir(), `mimic-scan-missing-${Date.now()}`);
    await expect(loadScanCorpus(missing)).rejects.toThrow();
    const corpus = await loadScanCorpus(ROOT);
    expect(corpus.length).toBeGreaterThan(0);
    await expect(loadScanCorpus(missing)).rejects.toThrow();
    expect(await loadScanCorpus(ROOT)).toBe(corpus);
  });
});

describe("GR-008 focus preventScroll AST", () => {
  test("accepts static preventScroll forms, aliases, and explicit autoFocus={false}", () => {
    const accepted = [
      "el.focus({ preventScroll: true });",
      "ref.current?.focus({ preventScroll: true });",
      "el.focus({ preventScroll: true as const });",
      "el.focus({ preventScroll: (true) });",
      "el.focus({ preventScroll: !false });",
      "el.focus({ preventScroll: true satisfies boolean });",
      "const preventScroll = true; el.focus({ preventScroll });",
      "const opts = { preventScroll: true } as const; el.focus(opts);",
      "const f = el.focus; f({ preventScroll: true });",
      "el.focus.bind(el)({ preventScroll: true });",
      "const f = el.focus.bind(el); f({ preventScroll: true });",
      "const { focus } = el; focus.call(el, { preventScroll: true });",
      "const { focus } = el; focus.apply(el, [{ preventScroll: true }]);",
      "const { focus } = el; focus({ preventScroll: true });",
      "HTMLElement.prototype.focus.call(el, { preventScroll: true });",
      "HTMLElement.prototype.focus.apply(el, [{ preventScroll: true }]);",
      "SVGElement.prototype.focus.call(el, { preventScroll: true });",
      "Reflect.apply(el.focus, el, [{ preventScroll: true }]);",
      "Reflect.apply(HTMLElement.prototype.focus, el, [{ preventScroll: true }]);",
      'const method = "focus"; el[method]({ preventScroll: true });',
      "<input autoFocus={false} />;",
      "el.click();",
    ];
    for (const source of accepted) {
      expect(scanFocusPreventScroll("ok.tsx", source)).toEqual([]);
    }
  });

  test("fail-closes every bypass, scrollIntoView, autoFocus, and unresolved computed call", () => {
    const rejected = [
      "el.focus();",
      "ref.current?.focus();",
      "el.focus({});",
      "el.focus({ preventScroll: false });",
      "el.focus({ preventScroll: dynamicVar });",
      "el.focus(opts);",
      "el.focus({ ...spread });",
      "const f = el.focus; f();",
      "el.focus.bind(el)();",
      "const f = el.focus.bind(el); f();",
      "const { focus } = el; focus.call(el);",
      "const { focus } = el; focus.apply(el, []);",
      "const { focus } = el; focus();",
      "HTMLElement.prototype.focus.call(el);",
      "HTMLElement.prototype.focus.apply(el, []);",
      "SVGElement.prototype.focus.call(el);",
      "Element.prototype.scrollIntoView.call(el);",
      "Reflect.apply(el.focus, el, []);",
      "Reflect.apply(HTMLElement.prototype.focus, el, []);",
      'const method = "focus"; el[method]();',
      'const method = "scrollIntoView"; el[method]();',
      "el[method]();",
      "ref.current[method]();",
      "el.scrollIntoView();",
      "const s = el.scrollIntoView; s();",
      "el.scrollIntoView.bind(el)();",
      "Reflect.apply(el.scrollIntoView, el, []);",
      "<input autoFocus />;",
      "<button autoFocus={true} />;",
      "<input autoFocus={dynamicFlag} />;",
    ];
    for (const source of rejected) {
      const hits = scanFocusPreventScroll("content/themes/00-fixture/demos/BadDemo.tsx", source);
      expect(hits.length).toBeGreaterThan(0);
      expect(hits[0]?.message).toContain("GR-008");
      expect(hits[0]?.message).toContain("content/themes/00-fixture/demos/BadDemo.tsx");
    }
  });

  test("fail-closes Round 2 alias, spread, computed, and scroll patterns", () => {
    const rejected = [
      'const method = "focus"; const widget = inputRef.current; widget?.[method]();',
      "const widget = inputRef.current; widget?.[method]();",
      "<input {...{ autoFocus: true }} />;",
      "const spreadProps = { autoFocus: true }; return <input {...spreadProps} />;",
      "const a = { autoFocus: true }; const spreadProps = { ...a }; return <input {...spreadProps} />;",
      "window.scrollTo(0, 200);",
      "window.scroll(0, 200);",
      "window.scrollBy(0, 200);",
      "scrollTo(0, 200);",
      "scroll(0, 200);",
      "scrollBy(0, 200);",
      "el.scrollTo(0, 200);",
      "el.scroll(0, 200);",
      "el.scrollBy(0, 200);",
      "(0, el.focus)();",
      'const f = el["focus"]; f();',
      'const { "focus": f } = el; f();',
      "const [f] = [el.focus]; f();",
      "const o = { f: el.focus }; o.f();",
      'const method = "scrollTo"; window[method](0, 200);',
      "const s = window.scrollTo; s(0, 200);",
      "window.scrollTo.bind(window)(0, 200);",
      "Reflect.apply(window.scrollTo, window, [0, 200]);",
    ];
    for (const source of rejected) {
      const hits = scanFocusPreventScroll("content/themes/00-fixture/demos/BadDemo.tsx", source);
      expect(hits.length).toBeGreaterThan(0);
      expect(hits[0]?.message).toContain("GR-008");
    }
    expect(
      scanFocusPreventScroll(
        "ok.tsx",
        "const spreadProps = { autoFocus: false }; const view = <input {...spreadProps} />;",
      ),
    ).toEqual([]);
  });

  test("fail-closes string timer handlers and accepts local scroll helpers", () => {
    for (const source of [
      'setTimeout("window.scrollTo(0,9)", 0);',
      'setInterval("window.scrollTo(0,9)", 0);',
      'window.setTimeout("window.scrollTo(0,9)", 0);',
      "setTimeout(`window.scrollTo(0,9)`, 0);",
    ]) {
      const hits = scanFocusPreventScroll("content/themes/00-fixture/demos/BadDemo.tsx", source);
      expect(hits.length).toBeGreaterThan(0);
      expect(hits[0]?.message).toContain("GR-008");
    }
    expect(
      scanFocusPreventScroll("ok.tsx", "function scrollTo(n: number) { return n; } scrollTo(1);"),
    ).toEqual([]);
    expect(
      scanFocusPreventScroll("ok.tsx", "const scrollTo = (n: number) => n; scrollTo(1);"),
    ).toEqual([]);
  });

  test("quoted focus aliases stay in the corpus prefilter and fail the AST scan", () => {
    for (const source of ['const f = el["focus"]; f();', 'const { "focus": f } = el; f();']) {
      expect(needsFocusScan(source)).toBe(true);
      const hits = scanFocusPreventScroll("content/themes/00-fixture/demos/BadDemo.tsx", source);
      expect(hits.length).toBeGreaterThan(0);
      expect(hits[0]?.message).toContain("GR-008");
    }
  });

  test("theme demo focus scan stays under 50ms and reports remaining B1 hits", async () => {
    const first = await checkThemeDemoFocusPreventScroll(ROOT);
    const started = performance.now();
    const hits = await checkThemeDemoFocusPreventScroll(ROOT);
    const elapsed = performance.now() - started;
    expect(elapsed).toBeLessThan(50);
    expect(hits).toEqual(first);
    for (const hit of hits) {
      expect(hit.message).toContain("GR-008");
    }
  });
});
