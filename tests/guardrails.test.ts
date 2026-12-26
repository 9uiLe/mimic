import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { Window } from "happy-dom";
import { act, type ComponentType, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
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
import { scanFocusPreventScroll } from "../tools/focus-scan";
import { installMountGuard, MOUNT_GUARD_CONFIG } from "../tools/mount-guard";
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
  ReplaceSamePathDeadDemo,
  ReplaceSamePathDeadWithSiblingDemo,
  SameAriaLabelDemo,
  SameDataChipDeadSiblingDemo,
  SameLabelChipsDemo,
  SameLabelNoDataDemo,
  SameLabelOtherModeDeadDemo,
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
    const probe = beginMountProbe();
    let rendered: Awaited<ReturnType<typeof renderDemo>> | undefined;
    try {
      rendered = await renderDemo(Demo);
      await expect(
        assertInitialMountGuards(
          rendered.demo.dataset.demoId ?? "mount",
          rendered.demo,
          probe.state,
        ),
      ).rejects.toThrow(/GR-008/);
    } finally {
      probe.restore();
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
      expect(demo.textContent).toContain("Clicked 1");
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
