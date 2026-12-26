import { act } from "react";
import {
  assertRenderedGuards,
  drainCapturedMountWork,
  initialMountFocusError,
  type MountProbeState,
  mountScrollError,
  OPEN_DIALOG_SELECTOR,
  releaseMountTimerCapture,
} from "./demo-guardrails";

export { beginMountProbe, installMountProbe } from "./demo-guardrails";

function fingerprint(root: HTMLElement): string {
  const fields = [...root.querySelectorAll("input, button, [role='tab']")].map((element) => {
    if ("checked" in element && "type" in element) {
      const input = element as HTMLInputElement;
      return `${input.type}:${input.checked}:${input.value}`;
    }
    return `${element.getAttribute("aria-selected") ?? ""}:${element.textContent ?? ""}`;
  });
  return `${root.getAttribute("data-demo-state") ?? ""}|${fields.join("|")}|${root.innerHTML}`;
}

async function click(element: HTMLElement): Promise<void> {
  await act(async () => {
    element.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
  });
}

async function pressEscape(): Promise<void> {
  await act(async () => {
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
    );
  });
}

export async function flushMountWork(): Promise<void> {
  const probeWindow = window as unknown as Parameters<typeof drainCapturedMountWork>[0];
  for (let step = 0; step < 50; step += 1) {
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    let ran = 0;
    await act(async () => {
      ran = drainCapturedMountWork(probeWindow);
    });
    if (ran === 0) break;
  }
  releaseMountTimerCapture(probeWindow);
}

export async function assertInitialMountGuards(
  demoId: string,
  node: HTMLElement,
  probe?: MountProbeState,
): Promise<void> {
  await flushMountWork();
  const focus = initialMountFocusError(document);
  if (focus) throw new Error(`${demoId} ${focus}`);
  if (window.scrollY !== 0) {
    throw new Error(`${demoId} GR-008 initial mount must keep window.scrollY === 0`);
  }
  if (probe) {
    const scroll = mountScrollError(probe);
    if (scroll) throw new Error(`${demoId} ${scroll}`);
  }
  assertRenderedGuards(demoId, node);
}

export async function assertTablistsChangeOutput(demoId: string, node: HTMLElement): Promise<void> {
  const seen = new Set<string>();
  while (true) {
    const tablists = [...node.querySelectorAll<HTMLElement>("[role='tablist']")];
    const next = tablists.find((tablist, index) => {
      const key = `${tablist.getAttribute("aria-label") ?? ""}:${index}`;
      return !seen.has(key) && tablist.querySelectorAll("[role='tab']").length >= 2;
    });
    if (!next) break;
    const index = tablists.indexOf(next);
    seen.add(`${next.getAttribute("aria-label") ?? ""}:${index}`);
    const tabs = [...next.querySelectorAll<HTMLElement>("[role='tab']")];
    const prints: string[] = [];
    for (const tab of tabs) {
      await click(tab);
      assertRenderedGuards(demoId, node);
      prints.push(fingerprint(node));
    }
    if (new Set(prints).size !== tabs.length) {
      throw new Error(`${demoId} stub tabs must change rendered output`);
    }
  }
}

export async function assertDialogContract(demoId: string, node: HTMLElement): Promise<void> {
  const namedAfter = [...node.querySelectorAll<HTMLElement>("[role='tab']")].find((tab) =>
    /After/.test(tab.textContent ?? ""),
  );
  if (namedAfter) await click(namedAfter);
  if (node.querySelector(OPEN_DIALOG_SELECTOR)) await pressEscape();
  assertRenderedGuards(demoId, node);

  const buttons = [...node.querySelectorAll<HTMLButtonElement>("button")].filter(
    (button) => button.getAttribute("role") !== "tab",
  );
  for (const button of buttons) {
    if (!node.contains(button)) continue;
    const openedBefore = node.querySelector(OPEN_DIALOG_SELECTOR) !== null;
    await click(button);
    assertRenderedGuards(demoId, node);
    const dialog = node.querySelector<HTMLElement>(OPEN_DIALOG_SELECTOR);
    if (!dialog) continue;
    if (!openedBefore && !dialog.contains(document.activeElement)) {
      throw new Error(`${demoId} dialog must receive focus`);
    }
    await pressEscape();
    if (node.querySelector(OPEN_DIALOG_SELECTOR)) {
      throw new Error(`${demoId} dialog must close on Escape`);
    }
    if (!(document.activeElement === button || button.contains(document.activeElement ?? null))) {
      throw new Error(`${demoId} dialog must restore focus after Escape`);
    }
  }
}
