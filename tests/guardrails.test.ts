import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { Window } from "happy-dom";
import { act, type ComponentType, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import {
  createVirtualAnalyzer,
  getFileAnalyzer,
  getSharedAnalyzer,
  resetAstProgramCache,
  resetSharedAnalyzerCache,
} from "../tools/ast-program";
import {
  dialogAccessibleNameError,
  isModeSwitchControl,
  openDialogNameErrors,
  pageLoadGuardError,
} from "../tools/demo-guardrails";
import {
  assertInitialMountGuards,
  assertLiveControls,
  assertRenderedGuards,
  beginMountProbe,
  resetMountScroll,
} from "../tools/demo-interact";
import { scanExemptSource } from "../tools/exempt-scope";
import { scanFocusPreventScroll } from "../tools/focus-scan";
import { checkGuardrails } from "../tools/guardrail-check";
import { scanRawHex } from "../tools/hex-check";
import { installMountGuard, MOUNT_GUARD_CONFIG } from "../tools/mount-guard";
import { ROOT } from "../tools/paths";
import { resolveStaticValues } from "../tools/static-resolve";
import {
  AlwaysDeadAllModesDemo,
  BeforeResetActionDemo,
  ConstStateOtherModeDeadDemo,
  ConstStatePressedOtherModeDeadDemo,
  DeadBeforeResetActionDemo,
  DeadPressedButtonDemo,
  DeadSelectedButtonDemo,
  DeadSwitchCheckedDemo,
  DelayedTimeoutFocus20Demo,
  DelayedTimeoutFocus300Demo,
  DelayedTimeoutFocus1200Demo,
  DelayedTimeoutFocusDemo,
  DelayedTimeoutScroll20Demo,
  IntervalFocus700Demo,
  JpToggleDeadAfterDemo,
  LabelChangingButtonDemo,
  LivePressedToggleDemo,
  LiveSwitchCheckedDemo,
  ModeNoopThenLiveDemo,
  MountElementScrollByDemo,
  MountElementScrollToDemo,
  MountElementScrollTopDemo,
  MountScrollIntoViewDemo,
  NamedAlertDialogDemo,
  NamedNativeDialogDemo,
  NestedModeDeadDemo,
  NonTabModeDeadButtonDemo,
  PressedSwitcherDeadAfterDemo,
  RafFocusDemo,
  ReplaceSamePathDeadConstantStateDemo,
  ReplaceSamePathDeadDemo,
  ReplaceSamePathDeadWithSiblingConstantStateDemo,
  ReplaceSamePathDeadWithSiblingDemo,
  SameAriaLabelDemo,
  SameDataChipDeadSiblingDemo,
  SameLabelChipsDemo,
  SameLabelNoDataDemo,
  SameLabelOtherModeDeadDemo,
  SamePanelOtherModeDeadDemo,
  SamePanelPressedOtherModeDeadDemo,
  SelectedRadioDemo,
  SelfRemovingThenDeadButtonDemo,
  SelfRemovingThenDeadButtonWithDataDemo,
  StateToggleDeadButtonDemo,
  SwitcherNoPanelAttrDeadAfterDemo,
  ThreeModesDeadThirdDemo,
  UnnamedAlertDialogDemo,
} from "./fixtures/guardrail-demos";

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
  assignGlobal("Element", window.Element);
  assignGlobal("SVGElement", window.SVGElement);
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

describe("guardrail review fixes", () => {
  beforeAll(() => {
    installDom();
  });

  afterAll(() => {
    windowRef.current?.close();
  });

  async function expectMountGuardFailure(Demo: ComponentType): Promise<void> {
    resetMountScroll();
    expect(window.scrollY).toBe(0);
    let probe: ReturnType<typeof beginMountProbe> | undefined;
    let rendered: Awaited<ReturnType<typeof renderDemo>> | undefined;
    try {
      probe = beginMountProbe();
      rendered = await renderDemo(Demo);
      await expect(
        assertInitialMountGuards(
          rendered.demo.dataset.demoId ?? "mount",
          rendered.demo,
          probe.state,
        ),
      ).rejects.toThrow(/GR-008/);
    } finally {
      probe?.restore();
      if (rendered) await unmount(rendered.root, rendered.host);
      resetMountScroll();
    }
  }

  test("GR-008 fail-closes delayed setTimeout focus, rAF focus, and mount scrollIntoView", async () => {
    for (const Demo of [
      DelayedTimeoutFocusDemo,
      DelayedTimeoutFocus20Demo,
      DelayedTimeoutFocus300Demo,
      DelayedTimeoutFocus1200Demo,
      DelayedTimeoutScroll20Demo,
      IntervalFocus700Demo,
      RafFocusDemo,
      MountScrollIntoViewDemo,
    ]) {
      await expectMountGuardFailure(Demo);
    }
  });

  test("GR-008 fail-closes element scrollTo on mount", async () => {
    await expectMountGuardFailure(MountElementScrollToDemo);
  });

  test("GR-008 fail-closes element scrollTop on mount", async () => {
    await expectMountGuardFailure(MountElementScrollTopDemo);
  });

  test("GR-008 fail-closes element scrollBy on mount", async () => {
    await expectMountGuardFailure(MountElementScrollByDemo);
  });

  test("GR-008 clearInterval decrements pending without hanging", () => {
    resetMountScroll();
    const installed = installMountGuard(
      { ...MOUNT_GUARD_CONFIG, captureTimers: false },
      window as unknown as Parameters<typeof installMountGuard>[1],
    );
    try {
      const started = Date.now();
      const id = window.setInterval(() => {}, 700);
      expect(installed.state.pending).toBe(1);
      window.clearInterval(id);
      expect(installed.state.pending).toBe(0);
      expect(Date.now() - started).toBeLessThan(200);
    } finally {
      installed.restore();
    }
  });

  test("GR-008 cross-clearTimeout and clearInterval decrement pending", () => {
    resetMountScroll();
    const installed = installMountGuard(
      { ...MOUNT_GUARD_CONFIG, captureTimers: false },
      window as unknown as Parameters<typeof installMountGuard>[1],
    );
    try {
      const started = Date.now();
      const intervalId = window.setInterval(() => {}, 700);
      expect(installed.state.pending).toBe(1);
      window.clearTimeout(intervalId);
      expect(installed.state.pending).toBe(0);
      const timeoutId = window.setTimeout(() => {}, 700);
      expect(installed.state.pending).toBe(1);
      window.clearInterval(timeoutId);
      expect(installed.state.pending).toBe(0);
      expect(Date.now() - started).toBeLessThan(200);
    } finally {
      installed.restore();
    }
  });

  test("GR-008 page-load helper fail-closes unrequested focus and scroll records", () => {
    expect(
      pageLoadGuardError({
        scrollY: 0,
        activeElementIsBody: true,
        nestedDemoPanel: false,
        unrequestedFocusWithoutPreventScroll: 1,
      }),
    ).toContain("focus");
    expect(
      pageLoadGuardError({
        scrollY: 0,
        activeElementIsBody: true,
        nestedDemoPanel: false,
        unrequestedScroll: 1,
      }),
    ).toContain("scroll");
  });

  test("GR-009 treats a control as live when any reachable mode changes the DOM", async () => {
    const { host, root, demo } = await renderDemo(ModeNoopThenLiveDemo);
    try {
      await expect(assertLiveControls("mode-noop-then-live", demo)).rejects.toThrow(/dead control/);
    } finally {
      await unmount(root, host);
    }
  });

  test("GR-009 fail-closes a control that is a no-op in every reachable mode", async () => {
    const { host, root, demo } = await renderDemo(AlwaysDeadAllModesDemo);
    try {
      await expect(assertLiveControls("always-dead", demo)).rejects.toThrow(/dead control/);
    } finally {
      await unmount(root, host);
    }
  });

  test("GR-009 tests a Before-prefixed action button instead of skipping it as a mode switch", async () => {
    const live = await renderDemo(BeforeResetActionDemo);
    try {
      const reset = [...live.demo.querySelectorAll("button")].find((button) =>
        (button.textContent ?? "").startsWith("Before をリセット"),
      );
      if (!reset) throw new Error("missing reset button");
      expect(isModeSwitchControl(reset)).toBe(false);
      await assertLiveControls("before-reset", live.demo);
    } finally {
      await unmount(live.root, live.host);
    }

    const dead = await renderDemo(DeadBeforeResetActionDemo);
    try {
      await expect(assertLiveControls("dead-before-reset", dead.demo)).rejects.toThrow(
        /dead control/,
      );
    } finally {
      await unmount(dead.root, dead.host);
    }
  });

  test("GR-009 terminates when a button label changes on every click", async () => {
    const { host, root, demo } = await renderDemo(LabelChangingButtonDemo);
    try {
      await assertLiveControls("label-changing", demo);
      expect(demo.textContent).toContain("Clicked 2");
    } finally {
      await unmount(root, host);
    }
  });

  test("GR-010 fail-closes unnamed alertdialog and accepts named dialogs", async () => {
    const unnamed = await renderDemo(UnnamedAlertDialogDemo);
    try {
      const open = unnamed.demo.querySelector("button");
      if (!open) throw new Error("missing open button");
      await act(async () => {
        open.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
      });
      const dialog = unnamed.demo.querySelector("[role='alertdialog']");
      if (!dialog) throw new Error("alertdialog did not open");
      expect(dialogAccessibleNameError(dialog, document)).toContain("GR-010");
      expect(openDialogNameErrors(unnamed.demo, document).join(" ")).toContain("GR-010");
      expect(() => assertRenderedGuards("unnamed-alertdialog", unnamed.demo)).toThrow(/GR-010/);
    } finally {
      await unmount(unnamed.root, unnamed.host);
    }

    const namedAlert = await renderDemo(NamedAlertDialogDemo);
    try {
      const open = namedAlert.demo.querySelector("button");
      if (!open) throw new Error("missing open button");
      await act(async () => {
        open.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
      });
      expect(() => assertRenderedGuards("named-alertdialog", namedAlert.demo)).not.toThrow();
    } finally {
      await unmount(namedAlert.root, namedAlert.host);
    }

    const namedNative = await renderDemo(NamedNativeDialogDemo);
    try {
      const open = namedNative.demo.querySelector("button");
      if (!open) throw new Error("missing open button");
      await act(async () => {
        open.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
      });
      expect(namedNative.demo.querySelector("dialog[open]")).toBeTruthy();
      expect(() => assertRenderedGuards("named-native-dialog", namedNative.demo)).not.toThrow();
    } finally {
      await unmount(namedNative.root, namedNative.host);
    }
  });

  test("GR-008 AST scanner stays on the shared parse path", () => {
    expect(scanFocusPreventScroll("ok.tsx", "el.focus({ preventScroll: true });")).toEqual([]);
  });

  test("GR-009 fail-closes handler-less pressed and selected buttons", async () => {
    for (const Demo of [DeadPressedButtonDemo, DeadSelectedButtonDemo]) {
      const { host, root, demo } = await renderDemo(Demo);
      try {
        await expect(assertLiveControls(demo.dataset.demoId ?? "dead", demo)).rejects.toThrow(
          /dead control/,
        );
      } finally {
        await unmount(root, host);
      }
    }
  });

  test("GR-009 accepts a working aria-pressed toggle", async () => {
    const { host, root, demo } = await renderDemo(LivePressedToggleDemo);
    try {
      await assertLiveControls("live-pressed", demo);
    } finally {
      await unmount(root, host);
    }
  });

  test("GR-009 fail-closes a dead button after an earlier control removes itself", async () => {
    for (const Demo of [SelfRemovingThenDeadButtonDemo, SelfRemovingThenDeadButtonWithDataDemo]) {
      const { host, root, demo } = await renderDemo(Demo);
      try {
        await expect(assertLiveControls(demo.dataset.demoId ?? "shift-dead", demo)).rejects.toThrow(
          /dead control/,
        );
      } finally {
        await unmount(root, host);
      }
    }
  });

  test("GR-009 fail-closes a handler-less checked switch and accepts a live switch", async () => {
    const dead = await renderDemo(DeadSwitchCheckedDemo);
    try {
      await expect(assertLiveControls("dead-switch", dead.demo)).rejects.toThrow(/dead control/);
    } finally {
      await unmount(dead.root, dead.host);
    }

    const live = await renderDemo(LiveSwitchCheckedDemo);
    try {
      await assertLiveControls("live-switch", live.demo);
    } finally {
      await unmount(live.root, live.host);
    }
  });

  test("GR-009 treats a selected radio as inert", async () => {
    const { host, root, demo } = await renderDemo(SelectedRadioDemo);
    try {
      await assertLiveControls("selected-radio", demo);
    } finally {
      await unmount(root, host);
    }
  });

  test("GR-009 catches a dead button revealed by a non-tab mode switch", async () => {
    for (const Demo of [NonTabModeDeadButtonDemo, StateToggleDeadButtonDemo]) {
      const { host, root, demo } = await renderDemo(Demo);
      try {
        await expect(assertLiveControls(demo.dataset.demoId ?? "mode", demo)).rejects.toThrow(
          /dead control/,
        );
      } finally {
        await unmount(root, host);
      }
    }
  });

  test("GR-009 fail-closes a dead chip that shares data-kind with a live sibling", async () => {
    const { host, root, demo } = await renderDemo(SameDataChipDeadSiblingDemo);
    try {
      await expect(assertLiveControls("same-data-chip", demo)).rejects.toThrow(/Dead chip/);
    } finally {
      await unmount(root, host);
    }
  });

  test("GR-009 fail-closes a dead After button reused across non-mode-attr switchers", async () => {
    for (const Demo of [
      JpToggleDeadAfterDemo,
      PressedSwitcherDeadAfterDemo,
      SwitcherNoPanelAttrDeadAfterDemo,
    ]) {
      const { host, root, demo } = await renderDemo(Demo);
      try {
        await expect(assertLiveControls(demo.dataset.demoId ?? "reuse", demo)).rejects.toThrow(
          /dead control/,
        );
      } finally {
        await unmount(root, host);
      }
    }
  });

  test("GR-009 fail-closes same-label and same-aria-label dead siblings", async () => {
    for (const Demo of [SameLabelChipsDemo, SameLabelNoDataDemo, SameAriaLabelDemo]) {
      const { host, root, demo } = await renderDemo(Demo);
      try {
        await expect(assertLiveControls(demo.dataset.demoId ?? "same-label", demo)).rejects.toThrow(
          /dead control/,
        );
      } finally {
        await unmount(root, host);
      }
    }
  });

  test("GR-009 fail-closes a dead same-label control that appears in another mode", async () => {
    const { host, root, demo } = await renderDemo(SameLabelOtherModeDeadDemo);
    try {
      await expect(assertLiveControls("same-label-other-mode-dead", demo)).rejects.toThrow(
        /dead control/,
      );
    } finally {
      await unmount(root, host);
    }
  });

  test("GR-009 fail-closes a dead same-label control when data-demo-state stays constant", async () => {
    for (const Demo of [ConstStateOtherModeDeadDemo, ConstStatePressedOtherModeDeadDemo]) {
      const { host, root, demo } = await renderDemo(Demo);
      try {
        await expect(
          assertLiveControls(demo.dataset.demoId ?? "const-state", demo),
        ).rejects.toThrow(/dead control/);
      } finally {
        await unmount(root, host);
      }
    }
  });

  test("GR-009 fail-closes a dead replacement button that reuses the same path", async () => {
    for (const Demo of [ReplaceSamePathDeadDemo, ReplaceSamePathDeadWithSiblingDemo]) {
      const { host, root, demo } = await renderDemo(Demo);
      try {
        await expect(
          assertLiveControls(demo.dataset.demoId ?? "replace-same-path", demo),
        ).rejects.toThrow(/dead control|was not clicked/);
      } finally {
        await unmount(root, host);
      }
    }
  });

  test("GR-009 fail-closes a reused button whose label changes while data-demo-state stays constant", async () => {
    for (const Demo of [
      ReplaceSamePathDeadConstantStateDemo,
      ReplaceSamePathDeadWithSiblingConstantStateDemo,
    ]) {
      const { host, root, demo } = await renderDemo(Demo);
      try {
        await expect(
          assertLiveControls(demo.dataset.demoId ?? "replace-same-path-constant", demo),
        ).rejects.toThrow(/dead control|was not clicked/);
      } finally {
        await unmount(root, host);
      }
    }
  });

  test("GR-009 fail-closes a dead same-label control inside one reused panel", async () => {
    for (const Demo of [SamePanelOtherModeDeadDemo, SamePanelPressedOtherModeDeadDemo]) {
      const { host, root, demo } = await renderDemo(Demo);
      try {
        await expect(assertLiveControls(demo.dataset.demoId ?? "same-panel", demo)).rejects.toThrow(
          /dead control/,
        );
      } finally {
        await unmount(root, host);
      }
    }
  });

  test("GR-009 fail-closes a dead control in a third or nested mode", async () => {
    for (const Demo of [ThreeModesDeadThirdDemo, NestedModeDeadDemo]) {
      const { host, root, demo } = await renderDemo(Demo);
      try {
        await expect(
          assertLiveControls(demo.dataset.demoId ?? "nested-mode", demo),
        ).rejects.toThrow(/dead control/);
      } finally {
        await unmount(root, host);
      }
    }
  });
});

describe("GR-005 before-demo exemption scope", () => {
  test("allows before-demo on a top-level before panel", () => {
    const issues = scanExemptSource(
      "valid-before.tsx",
      `
        export function Demo() {
          return (
            <div data-demo-panel="before" data-spacing-exempt="before-demo">
              Before
            </div>
          );
        }
      `,
    );
    expect(issues).toEqual([]);
  });

  test("narrows if (before) so panel is before under CFA", () => {
    const issues = scanExemptSource(
      "cfa-before.tsx",
      `
        function Panel({ panel }: { panel: "before" | "after" }) {
          const before = panel === "before";
          if (before) {
            return <div data-demo-panel={panel} data-spacing-exempt="before-demo" />;
          }
          return <div data-demo-panel={panel} />;
        }
      `,
    );
    expect(issues).toEqual([]);
  });

  test("forbids before-demo in the else branch of if (before)", () => {
    const issues = scanExemptSource(
      "cfa-after.tsx",
      `
        function Panel({ panel }: { panel: "before" | "after" }) {
          const before = panel === "before";
          if (before) {
            return <div data-demo-panel={panel} />;
          }
          return <div data-demo-panel={panel} data-spacing-exempt="before-demo" />;
        }
      `,
    );
    expect(issues.length).toBeGreaterThan(0);
  });

  test("allows a before-gated exemption that tracks the panel union", () => {
    const issues = scanExemptSource(
      "gated-panel.tsx",
      `
        function Panel({ panel }: { panel: "before" | "after" }) {
          const before = panel === "before";
          return (
            <div
              data-demo-panel={panel}
              data-spacing-exempt={before ? "before-demo" : undefined}
            />
          );
        }
      `,
    );
    expect(issues).toEqual([]);
  });

  test("forbids before-demo inside an After panel", () => {
    const issues = scanExemptSource(
      "after-panel.tsx",
      `
        export function Demo() {
          return <div data-demo-panel="after" data-spacing-exempt="before-demo" />;
        }
      `,
    );
    expect(issues.some((issue) => issue.message.includes("after"))).toBe(true);
  });

  test("forbids a ternary that smuggles before-demo into an After panel", () => {
    const issues = scanExemptSource(
      "after-ternary.tsx",
      `
        export function Demo({ isAfter }: { isAfter: boolean }) {
          return (
            <div
              data-demo-panel="after"
              data-spacing-exempt={isAfter ? "before-demo" : undefined}
            />
          );
        }
      `,
    );
    expect(issues.some((issue) => issue.message.includes("after"))).toBe(true);
  });

  test("forbids a ternary that places before-demo on the After condition", () => {
    const issues = scanExemptSource(
      "after-condition.tsx",
      `
        export function Demo({ isAfter }: { isAfter: boolean }) {
          return <div data-spacing-exempt={isAfter ? "before-demo" : undefined} />;
        }
      `,
    );
    expect(issues.length).toBeGreaterThan(0);
  });

  test("forbids before-demo inside an After branch", () => {
    const issues = scanExemptSource(
      "after-branch.tsx",
      `
        export function Demo({ isAfter }: { isAfter: boolean }) {
          return isAfter ? <div data-spacing-exempt="before-demo" /> : <div />;
        }
      `,
    );
    expect(issues.some((issue) => issue.message.includes("After branch"))).toBe(true);
  });

  test("forbids before-demo inside a nested before panel", () => {
    const issues = scanExemptSource(
      "nested-before.tsx",
      `
        export function Demo() {
          return (
            <div data-demo-panel="before">
              <div data-demo-panel="before" data-typography-exempt="before-demo" />
            </div>
          );
        }
      `,
    );
    expect(issues.some((issue) => issue.message.includes("nested"))).toBe(true);
  });

  test("fails closed when the exemption value cannot be resolved", () => {
    const issues = scanExemptSource(
      "dynamic-exempt.tsx",
      `
        export function Demo({ flag }: { flag: string }) {
          return <div data-demo-panel="before" data-spacing-exempt={flag} />;
        }
      `,
    );
    expect(issues.some((issue) => issue.message.includes("could not be statically resolved"))).toBe(
      true,
    );
  });

  test("rejects after-polarity ternary exemptions", () => {
    const issues = scanExemptSource(
      "after-polarity.tsx",
      `
        export function Demo({ mode }: { mode: "before" | "after" }) {
          return <div data-spacing-exempt={mode === "after" ? "before-demo" : undefined} />;
        }
      `,
    );
    expect(issues.length).toBeGreaterThan(0);
  });

  test("rejects unconditional ternary exemptions", () => {
    const issues = scanExemptSource(
      "true-ternary.tsx",
      `export function Demo() { return <div data-spacing-exempt={true ? "before-demo" : undefined} />; }`,
    );
    expect(issues.length).toBeGreaterThan(0);
  });

  test("rejects before-demo supplied through a JSX spread", () => {
    const issues = scanExemptSource(
      "spread-exempt.tsx",
      `export function Demo() { return <div {...{ "data-spacing-exempt": "before-demo" }} />; }`,
    );
    expect(issues.length).toBeGreaterThan(0);
  });

  test("allows a resolved JSX spread that cannot supply an exemption", () => {
    const issues = scanExemptSource(
      "spread-safe.tsx",
      `
        export function Demo({ before }: { before: boolean }) {
          return (
            <div
              data-demo-panel="before"
              data-spacing-exempt="before-demo"
              {...(before ? { "data-coupling": "atom" } : {})}
            />
          );
        }
      `,
    );
    expect(issues).toEqual([]);
  });

  test("rejects Astro exemption expressions", () => {
    const issues = scanExemptSource(
      "exempt.astro",
      `<div data-spacing-exempt={"before-demo"}></div>`,
    );
    expect(issues.some((issue) => issue.message.includes("could not be statically resolved"))).toBe(
      true,
    );
  });

  test("resolves imported exemption aliases through the TypeChecker", () => {
    const analyzer = createVirtualAnalyzer({
      "flags.ts": `export const BEFORE_EXEMPT = "before-demo";`,
      "alias-demo.tsx": `
        import { BEFORE_EXEMPT } from "./flags";
        export function Demo() {
          return <div data-demo-panel="before" data-spacing-exempt={BEFORE_EXEMPT} />;
        }
      `,
    });
    const source = analyzer.program.getSourceFile(
      analyzer.files.find((file) => file.endsWith("alias-demo.tsx")) ?? "",
    );
    expect(source).toBeDefined();
    const issues = scanExemptSource("alias-demo.tsx", source?.text ?? "", analyzer);
    expect(issues).toEqual([]);
  });
});

describe("GR-005 raw hex ban", () => {
  test("rejects raw hex colors in TSX style and attributes", () => {
    const issues = scanRawHex(
      "hex-demo.tsx",
      `
        export function Demo() {
          return (
            <div style={{ color: "#fff", border: "1px solid #ccc" }}>
              <span style={{ background: "#1a2b3c" }} />
            </div>
          );
        }
      `,
    );
    const values = issues.map((issue) => issue.value);
    expect(values).toContain("#fff");
    expect(values).toContain("#ccc");
    expect(values).toContain("#1a2b3c");
  });

  test("allows URL fragments, anchors, and non-color hash text", () => {
    const issues = scanRawHex(
      "anchors.tsx",
      `
        export function Demo() {
          return (
            <div>
              <a href="#settings">Settings</a>
              <a href="#section-id">Section</a>
              <p>PR #142 がマージされました</p>
            </div>
          );
        }
      `,
    );
    expect(issues).toEqual([]);
  });

  test("allows hex literals in schema/tokens.ts", () => {
    expect(scanRawHex("schema/tokens.ts", `export const accent = "#1a2b3c";`)).toEqual([]);
    expect(scanRawHex("tokens.ts", `export const accent = "#1a2b3c";`).length).toBeGreaterThan(0);
  });

  test("fails closed when a color attribute cannot be resolved", () => {
    const issues = scanRawHex(
      "dynamic-color.tsx",
      `
        export function Demo({ paint }: { paint: string }) {
          return <div style={{ color: paint }}>Swatch</div>;
        }
      `,
    );
    expect(issues.some((issue) => issue.message.includes("could not be statically resolved"))).toBe(
      true,
    );
    expect(
      scanRawHex(
        "no-hash-dynamic.tsx",
        `export function Demo({ paint }: { paint: string }) { return <div style={{ background: paint }} />; }`,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
    expect(
      issues.some(
        (issue) =>
          issue.message.includes("could not be statically resolved") || issue.value === "#112233",
      ),
    ).toBe(true);
  });

  test("fails closed on shorthand, spread, and unresolved style expressions", () => {
    expect(
      scanRawHex(
        "shorthand.tsx",
        `export function Demo({ color }: { color: string }) { return <div style={{ color }} />; }`,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
    expect(
      scanRawHex(
        "spread-style.tsx",
        `export function Demo({ extra }: { extra: object }) { return <div style={{ ...extra }} />; }`,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
    expect(
      scanRawHex(
        "style-expr.tsx",
        `export function Demo({ style }: { style: object }) { return <div style={style} />; }`,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
  });

  test("allows unresolved non-color style values in conditional objects", () => {
    expect(
      scanRawHex(
        "min-width.tsx",
        `
          export function Demo({ cond, dynamicVal }: { cond: boolean; dynamicVal: number }) {
            return <div style={cond ? { minWidth: dynamicVal } : undefined} />;
          }
        `,
      ),
    ).toEqual([]);
    expect(
      scanRawHex(
        "logical-width.tsx",
        `
          export function Demo({ cond, dynamicVal }: { cond: boolean; dynamicVal: number }) {
            return <div style={cond && { width: dynamicVal, height: dynamicVal, padding: dynamicVal }} />;
          }
        `,
      ),
    ).toEqual([]);
  });

  test("fails closed on unresolved color style branches, computed keys, and spreads", () => {
    expect(
      scanRawHex(
        "cond-color.tsx",
        `
          export function Demo({ cond, dynamicVal }: { cond: boolean; dynamicVal: string }) {
            return <div style={cond ? { color: dynamicVal } : undefined} />;
          }
        `,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
    expect(
      scanRawHex(
        "cond-background.tsx",
        `
          export function Demo({ cond, dynamicVal }: { cond: boolean; dynamicVal: string }) {
            return <div style={cond ? { background: dynamicVal } : undefined} />;
          }
        `,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
    expect(
      scanRawHex(
        "computed-style.tsx",
        `
          export function Demo({ dynamicKey, val }: { dynamicKey: string; val: string }) {
            return <div style={{ [dynamicKey]: val }} />;
          }
        `,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
    expect(
      scanRawHex(
        "spread-style-branch.tsx",
        `
          export function Demo({ dynamicSpread }: { dynamicSpread: object }) {
            return <div style={{ ...dynamicSpread }} />;
          }
        `,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
  });

  test("allows resolved border templates and pure color helpers", () => {
    expect(
      scanRawHex(
        "border-dashed.tsx",
        `
          export function Demo({ dashed }: { dashed: boolean }) {
            return <div style={{ border: \`1px \${dashed ? "dashed" : "solid"} var(--color-line)\` }} />;
          }
        `,
      ),
    ).toEqual([]);
    expect(
      scanRawHex(
        "border-mix.tsx",
        `
          function mix(brand: string, percent: number, other: string): string {
            return \`color-mix(in oklch, \${brand} \${percent}%, \${other})\`;
          }
          export function Demo({ before }: { before: boolean }) {
            const accent = "var(--color-accent)";
            const bg = "var(--color-bg)";
            const line = "var(--color-line)";
            return <div style={{ borderBottom: \`1px solid \${before ? mix(accent, 70, bg) : line}\` }} />;
          }
        `,
      ),
    ).toEqual([]);
  });

  test("flags hex and unresolved interpolations inside border templates", () => {
    expect(
      scanRawHex(
        "border-hex.tsx",
        `
          function paint(): string {
            return "#112233";
          }
          export function Demo({ before }: { before: boolean }) {
            return <div style={{ border: \`1px solid \${before ? paint() : "var(--color-line)"}\` }} />;
          }
        `,
      ).some((issue) => issue.value === "#112233"),
    ).toBe(true);
    expect(
      scanRawHex(
        "border-unknown.tsx",
        `
          export function Demo({ unknownVar }: { unknownVar: string }) {
            return <div style={{ border: \`1px solid \${unknownVar}\` }} />;
          }
        `,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
  });

  test("resolves static computed color keys and fail-closes unknown keys", () => {
    expect(
      scanRawHex(
        "computed-color.tsx",
        `export function Demo() { return <div style={{ ["color"]: "#112233" }} />; }`,
      ).some((issue) => issue.value === "#112233"),
    ).toBe(true);
    expect(
      scanRawHex(
        "computed-unknown-key.tsx",
        `
          export function Demo({ keyName }: { keyName: string }) {
            return <div style={{ [keyName]: "var(--color-ink)" }} />;
          }
        `,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
  });

  test("resolves helper and const bindings in the nearest lexical scope", () => {
    expect(
      scanRawHex(
        "shadow-inner-function.tsx",
        `
          function paint() { return "var(--color-ink)"; }
          export function Demo() {
            function paint() { return "#" + "ff0000"; }
            return <div style={{ color: paint() }} />;
          }
        `,
      ).some(
        (issue) =>
          issue.value === "#ff0000" || issue.message.includes("could not be statically resolved"),
      ),
    ).toBe(true);
    expect(
      scanRawHex(
        "shadow-block-arrow.tsx",
        `
          function paint() { return "var(--color-ink)"; }
          export function Demo() {
            {
              const paint = () => "#" + "abcdef";
              return <div style={{ color: paint() }} />;
            }
          }
        `,
      ).some(
        (issue) =>
          issue.value === "#abcdef" || issue.message.includes("could not be statically resolved"),
      ),
    ).toBe(true);
    expect(
      scanRawHex(
        "shadow-block-template.tsx",
        `
          function paint() { return "var(--color-ink)"; }
          export function Demo() {
            {
              const paint = () => \`#\${"112233"}\`;
              return <div style={{ color: paint() }} />;
            }
          }
        `,
      ).some((issue) => issue.value === "#112233"),
    ).toBe(true);
    expect(
      scanRawHex(
        "shadow-parameter.tsx",
        `
          function paint() { return "var(--color-ink)"; }
          export function Demo(paint: () => string) {
            return <div style={{ color: paint() }} />;
          }
        `,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
    expect(
      scanRawHex(
        "shadow-let.tsx",
        `
          function paint() { return "var(--color-ink)"; }
          export function Demo() {
            let paint = () => "var(--color-ink)";
            return <div style={{ color: paint() }} />;
          }
        `,
      ).some((issue) => issue.message.includes("could not be statically resolved")),
    ).toBe(true);
    expect(
      scanRawHex(
        "shadow-const-color.tsx",
        `
          const ink = "var(--color-ink)";
          export function Demo() {
            const ink = "#" + "112233";
            return <div style={{ color: ink }} />;
          }
        `,
      ).some(
        (issue) =>
          issue.value === "#112233" || issue.message.includes("could not be statically resolved"),
      ),
    ).toBe(true);
  });

  test("allows const maps and helper returns that cannot produce hex", () => {
    expect(
      scanRawHex(
        "oklch-map.tsx",
        `
          const FILL = { natural: "oklch(0.55 0.12 250)", hard: "oklch(0.9 0.03 250)" } as const;
          export function Demo({ zone }: { zone: "natural" | "hard" }) {
            return <span style={{ background: FILL[zone] }} />;
          }
        `,
      ),
    ).toEqual([]);
    expect(
      scanRawHex(
        "helper-color.tsx",
        `
          function statusColor(before: boolean): string {
            return before ? "var(--color-accent)" : "var(--color-success)";
          }
          export function Demo({ before }: { before: boolean }) {
            return <div style={{ color: statusColor(before) }} />;
          }
        `,
      ),
    ).toEqual([]);
  });
});

describe("GR-005 static resolve soundness", () => {
  test("does not pin untyped useState, reassigned let, or other.mode", () => {
    const analyzer = createVirtualAnalyzer({
      "soundness.tsx": `
        import { useState } from "react";
        export function Demo(other: { mode: string }) {
          const [mode] = useState("before");
          let current = "before";
          current = other.mode;
          return mode + current + other.mode;
        }
      `,
    });
    const source = analyzer.program.getSourceFile("/virtual/soundness.tsx");
    expect(source).toBeDefined();
    if (!source) return;
    const seen = new Set<string>();
    const visit = (node: import("typescript").Node) => {
      const text = node.getText(source);
      if (text === "mode" || text === "current" || text === "other.mode") {
        seen.add(text);
        const values = resolveStaticValues(node as import("typescript").Expression, {
          sourceFile: source,
          checker: analyzer.checker,
        });
        expect(values).toBeNull();
      }
      node.forEachChild(visit);
    };
    visit(source);
    expect(seen.has("mode")).toBe(true);
    expect(seen.has("current")).toBe(true);
    expect(seen.has("other.mode")).toBe(true);
  });

  test("invalidates per-file analyzer cache when source changes", () => {
    resetAstProgramCache();
    const first = getFileAnalyzer("cache.tsx", `export const value = "before";`);
    const second = getFileAnalyzer("cache.tsx", `export const value = "after";`);
    expect(first).not.toBe(second);
    expect(second.program.getSourceFile("cache.tsx")?.text).toContain("after");
  });

  test("does not leak virtual files across isolated analyzers", () => {
    const first = createVirtualAnalyzer({ "one.tsx": "export const one = 1;" });
    const second = createVirtualAnalyzer({ "two.tsx": "export const two = 2;" });
    expect(first.program.getSourceFile("/virtual/one.tsx")?.text).toContain("one");
    expect(second.program.getSourceFile("/virtual/two.tsx")?.text).toContain("two");
    expect(second.program.getSourceFile("/virtual/one.tsx")).toBeUndefined();
    expect(first.program.getSourceFile("/virtual/two.tsx")).toBeUndefined();
  });

  test("reuses the default ROOT shared analyzer and skips caching other roots", async () => {
    resetSharedAnalyzerCache();
    const first = await getSharedAnalyzer(ROOT);
    const second = await getSharedAnalyzer(ROOT);
    expect(second).toBe(first);
    const otherA = await getSharedAnalyzer("/tmp/mimic-guardrail-root-a");
    const otherB = await getSharedAnalyzer("/tmp/mimic-guardrail-root-a");
    expect(otherB).not.toBe(otherA);
    resetSharedAnalyzerCache();
    const third = await getSharedAnalyzer(ROOT);
    expect(third).not.toBe(first);
  });
});

describe("repository guardrails", () => {
  test("GR-005 static checks pass on the current tree", async () => {
    const { issues, timing } = await checkGuardrails();
    expect(issues).toEqual([]);
    expect(timing.totalMs).toBeGreaterThan(0);
  });
});
