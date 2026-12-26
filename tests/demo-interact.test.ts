import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { Window } from "happy-dom";
import { act, type ComponentType, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import {
  dialogAccessibleNameError,
  initialMountFocusError,
  nestedDemoPanelError,
  openDialogNameErrors,
  pageLoadGuardError,
} from "../tools/demo-guardrails";
import {
  assertDialogContract,
  assertInitialMountGuards,
  assertLiveControls,
  assertRenderedGuards,
  assertTablistsChangeOutput,
  beginMountProbe,
  legacyDomOrderLiveControls,
  resetMountScroll,
} from "../tools/demo-interact";
import { discoverContent } from "../tools/discover";
import { CONTENT } from "../tools/paths";
import { intentionalMarkError } from "./demo-intentional";
import {
  AutoFocusOnMountDemo,
  DeadBeforeButtonDemo,
  IndexShiftLiveButtonDemo,
  NamedDialogDemo,
  NestedDemoPanelDemo,
  SwitchedPanelDeadButtonDemo,
  UnnamedDialogDemo,
  UnnamedNativeDialogDemo,
} from "./fixtures/guardrail-demos";

type DemoModule = { default: ComponentType };

const windowRef = { current: null as Window | null };

function assignGlobal(name: string, value: unknown): void {
  (globalThis as Record<string, unknown>)[name] = value;
}

function installDom(): Window {
  const window = new Window({ url: "https://example.test/mimic/" });
  assignGlobal("window", window);
  assignGlobal("document", window.document);
  assignGlobal("navigator", window.navigator);
  assignGlobal("HTMLElement", window.HTMLElement);
  assignGlobal("HTMLButtonElement", window.HTMLButtonElement);
  assignGlobal("HTMLInputElement", window.HTMLInputElement);
  assignGlobal("HTMLDialogElement", window.HTMLDialogElement);
  assignGlobal("MouseEvent", window.MouseEvent);
  assignGlobal("KeyboardEvent", window.KeyboardEvent);
  assignGlobal("Event", window.Event);
  assignGlobal("Node", window.Node);
  assignGlobal("MutationObserver", window.MutationObserver);
  assignGlobal("getComputedStyle", window.getComputedStyle.bind(window));
  assignGlobal("requestAnimationFrame", (callback: FrameRequestCallback) =>
    window.setTimeout(() => callback(Date.now()), 0),
  );
  assignGlobal("cancelAnimationFrame", (id: number) => {
    window.clearTimeout(id as unknown as Parameters<Window["clearTimeout"]>[0]);
  });
  assignGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  windowRef.current = window;
  return window;
}

async function renderDemo(Demo: ComponentType): Promise<{
  host: HTMLElement;
  root: Root;
  demo: HTMLElement;
}> {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  await act(async () => {
    root.render(createElement(Demo));
  });
  const demo = host.querySelector<HTMLElement>("[data-demo-id]");
  if (!demo) throw new Error("Demo must render data-demo-id");
  return { host, root, demo };
}

async function unmount(root: Root, host: HTMLElement): Promise<void> {
  await act(async () => {
    root.unmount();
  });
  host.remove();
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}

function assertIntentionalMarks(demoId: string, node: HTMLElement): void {
  for (const element of node.querySelectorAll<HTMLElement>("[data-demo-intentional]")) {
    const error = intentionalMarkError(
      demoId,
      element.getAttribute("data-demo-intentional"),
      element.getAttribute("role"),
    );
    expect(error).toBe(null);
  }
}

describe("demo interactivity", () => {
  beforeAll(() => {
    installDom();
  });

  afterAll(() => {
    windowRef.current?.close();
  });

  test("discovered demos change output, keep live controls, and dismiss dialogs", async () => {
    const content = await discoverContent();
    expect(content.demos.length).toBeGreaterThan(0);
    const failures: string[] = [];

    for (const demo of content.demos) {
      const module = (await import(
        pathToFileURL(join(CONTENT, "themes", demo.slug, demo.file)).href
      )) as DemoModule;
      const Demo = module.default;
      expect(Demo).toBeTruthy();

      resetMountScroll();
      let probe: ReturnType<typeof beginMountProbe> | undefined;
      let rendered: Awaited<ReturnType<typeof renderDemo>> | undefined;
      try {
        probe = beginMountProbe();
        rendered = await renderDemo(Demo);
        let node = rendered.demo;
        const host = rendered.host;
        const root = rendered.root;
        let remounts = 0;
        assertIntentionalMarks(demo.id, node);
        await assertInitialMountGuards(demo.id, node, probe.state);
        node = await assertLiveControls(demo.id, node, async () => {
          remounts += 1;
          await act(async () => {
            root.render(createElement(Demo, { key: `live-scan-${remounts}` }));
          });
          const fresh = host.querySelector<HTMLElement>("[data-demo-id]");
          if (!fresh) throw new Error("Demo must render data-demo-id");
          return fresh;
        });
        await assertTablistsChangeOutput(demo.id, node);
        assertIntentionalMarks(demo.id, node);
        assertRenderedGuards(demo.id, node);
        await assertDialogContract(demo.id, node);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        failures.push(`${demo.slug}/${demo.file} (${demo.id}): ${message}`);
      } finally {
        probe?.restore();
        if (rendered) await unmount(rendered.root, rendered.host);
      }
    }

    expect(failures).toEqual([]);
  }, 15_000);

  test("GR-008 static AST requires preventScroll: true on demo focus calls", async () => {
    const { scanFocusPreventScroll } = await import("../tools/focus-scan");
    expect(scanFocusPreventScroll("ok.tsx", "el.focus({ preventScroll: true });")).toEqual([]);
    expect(
      scanFocusPreventScroll("ok.tsx", "ref.current?.focus({ preventScroll: true });"),
    ).toEqual([]);
    for (const source of [
      "el.focus();",
      "ref.current?.focus();",
      "el.focus({});",
      "el.focus({ preventScroll: false });",
      "el.focus({ preventScroll: dynamicVar });",
      "el.focus(opts);",
    ]) {
      const hits = scanFocusPreventScroll("BadDemo.tsx", source);
      expect(hits[0]?.message).toContain("GR-008");
      expect(hits[0]?.message).toContain("BadDemo.tsx:1");
    }
  });

  test("GR-008 fail-closes when first mount steals focus", async () => {
    resetMountScroll();
    expect(window.scrollY).toBe(0);
    const { host, root, demo } = await renderDemo(AutoFocusOnMountDemo);
    try {
      expect(document.activeElement === document.body).toBe(false);
      expect(initialMountFocusError(document)).toContain("GR-008");
      await expect(assertInitialMountGuards("autofocus-mount", demo)).rejects.toThrow(/GR-008/);
    } finally {
      await unmount(root, host);
    }
  });

  test("GR-008 page-load helper fail-closes on scroll or stolen focus", () => {
    expect(
      pageLoadGuardError({ scrollY: 0, activeElementIsBody: true, nestedDemoPanel: false }),
    ).toBe(null);
    expect(
      pageLoadGuardError({ scrollY: 24, activeElementIsBody: true, nestedDemoPanel: false }),
    ).toContain("scrollY");
    expect(
      pageLoadGuardError({ scrollY: 0, activeElementIsBody: false, nestedDemoPanel: false }),
    ).toContain("activeElement");
  });

  test("GR-009 panel scan catches a dead button that DOM-order tab switching unmounts", async () => {
    const legacy = await renderDemo(DeadBeforeButtonDemo);
    try {
      await legacyDomOrderLiveControls("dead-before", legacy.demo);
    } finally {
      await unmount(legacy.root, legacy.host);
    }

    const live = await renderDemo(DeadBeforeButtonDemo);
    try {
      await expect(assertLiveControls("dead-before", live.demo)).rejects.toThrow(/dead control/);
    } finally {
      await unmount(live.root, live.host);
    }
  });

  test("GR-009 does not re-click a live button after a sibling unmount shifts its index", async () => {
    const { host, root, demo } = await renderDemo(IndexShiftLiveButtonDemo);
    try {
      await assertLiveControls("index-shift-live", demo);
    } finally {
      await unmount(root, host);
    }
  });

  test("GR-009 fail-closes a same-label dead button that appears after a mode switch", async () => {
    const { host, root, demo } = await renderDemo(SwitchedPanelDeadButtonDemo);
    try {
      await expect(assertLiveControls("switched-dead", demo)).rejects.toThrow(/dead control/);
    } finally {
      await unmount(root, host);
    }
  });

  test("GR-010 fail-closes unnamed role=dialog and dialog[open] after interaction", async () => {
    const roleDialog = await renderDemo(UnnamedDialogDemo);
    try {
      const open = roleDialog.demo.querySelector("button");
      if (!open) throw new Error("missing open button");
      await act(async () => {
        open.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
      });
      const dialog = roleDialog.demo.querySelector("[role='dialog']");
      if (!dialog) throw new Error("dialog did not open");
      expect(dialogAccessibleNameError(dialog, document)).toContain("GR-010");
      expect(openDialogNameErrors(roleDialog.demo, document).join(" ")).toContain("GR-010");
      expect(() => assertRenderedGuards("unnamed-dialog", roleDialog.demo)).toThrow(/GR-010/);
    } finally {
      await unmount(roleDialog.root, roleDialog.host);
    }

    const nativeDialog = await renderDemo(UnnamedNativeDialogDemo);
    try {
      const open = nativeDialog.demo.querySelector("button");
      if (!open) throw new Error("missing open button");
      await act(async () => {
        open.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
      });
      expect(nativeDialog.demo.querySelector("dialog[open]")).toBeTruthy();
      expect(() => assertRenderedGuards("unnamed-native-dialog", nativeDialog.demo)).toThrow(
        /GR-010/,
      );
    } finally {
      await unmount(nativeDialog.root, nativeDialog.host);
    }

    const named = await renderDemo(NamedDialogDemo);
    try {
      const open = named.demo.querySelector("button");
      if (!open) throw new Error("missing open button");
      await act(async () => {
        open.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
      });
      expect(() => assertRenderedGuards("named-dialog", named.demo)).not.toThrow();
    } finally {
      await unmount(named.root, named.host);
    }
  });

  test("GR-010 accepts a valid aria-labelledby name", () => {
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-labelledby", "sheet-title");
    const title = document.createElement("strong");
    title.id = "sheet-title";
    title.textContent = "Confirm";
    document.body.append(title, dialog);
    try {
      expect(dialogAccessibleNameError(dialog, document)).toBe(null);
      title.textContent = "   ";
      expect(dialogAccessibleNameError(dialog, document)).toContain("GR-010");
      dialog.setAttribute("aria-labelledby", "missing-title");
      expect(dialogAccessibleNameError(dialog, document)).toContain("GR-010");
    } finally {
      title.remove();
      dialog.remove();
    }
  });

  test("GR-011 fail-closes nested data-demo-panel after the Before switch", async () => {
    const { host, root, demo } = await renderDemo(NestedDemoPanelDemo);
    try {
      expect(nestedDemoPanelError(demo)).toBe(null);
      const before = [...demo.querySelectorAll<HTMLElement>("[role='tab']")].find((tab) =>
        /Before/.test(tab.textContent ?? ""),
      );
      if (!before) throw new Error("missing Before tab");
      await act(async () => {
        before.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
      });
      expect(demo.querySelector("[data-demo-panel] [data-demo-panel]")).toBeTruthy();
      expect(nestedDemoPanelError(demo)).toContain("GR-011");
      expect(() => assertRenderedGuards("nested-panel", demo)).toThrow(/GR-011/);
      expect(
        pageLoadGuardError({ scrollY: 0, activeElementIsBody: true, nestedDemoPanel: true }),
      ).toContain("GR-011");
    } finally {
      await unmount(root, host);
    }
  });
});
