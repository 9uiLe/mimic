import { act } from "react";
import {
  initialMountFocusError,
  isInertControl,
  isModeSwitchControl,
  isPreviewControl,
  isSelectedTab,
  nestedDemoPanelError,
  openDialogNameErrors,
} from "./demo-guardrails";

export function fingerprint(root: HTMLElement): string {
  const fields = [...root.querySelectorAll("input, button, [role='tab']")]
    .map((element) => {
      if ("checked" in element && "type" in element) {
        const input = element as HTMLInputElement;
        return `${input.type}:${input.checked}:${input.value}`;
      }
      return `${element.getAttribute("aria-selected") ?? ""}:${element.getAttribute("aria-pressed") ?? ""}:${element.textContent ?? ""}`;
    })
    .join("|");
  return `${root.getAttribute("data-demo-state") ?? ""}|${fields}|${root.innerHTML}`;
}

export function controlKey(control: HTMLElement, index: number): string {
  const label = control.closest("label")?.textContent?.trim() ?? control.textContent?.trim() ?? "";
  return `${control.tagName}:${control.getAttribute("role") ?? ""}:${label}:${index}`;
}

export function currentControls(node: HTMLElement): HTMLElement[] {
  return [...node.querySelectorAll<HTMLElement>("button, [role='tab'], input[type='checkbox']")];
}

export function currentActionControls(node: HTMLElement): HTMLElement[] {
  return currentControls(node).filter(
    (control) => !isPreviewControl(control) && !isModeSwitchControl(control),
  );
}

export function currentModeSwitches(node: HTMLElement): HTMLElement[] {
  return currentControls(node).filter(
    (control) => !isPreviewControl(control) && isModeSwitchControl(control),
  );
}

export async function click(element: HTMLElement): Promise<void> {
  await act(async () => {
    element.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
  });
}

export async function pressEscape(): Promise<void> {
  await act(async () => {
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
    );
  });
}

export function assertRenderedGuards(demoId: string, node: HTMLElement): void {
  const nested = nestedDemoPanelError(node);
  if (nested) throw new Error(`${demoId} ${nested}`);
  const dialogErrors = openDialogNameErrors(node, document);
  if (dialogErrors.length) throw new Error(`${demoId} ${dialogErrors.join("; ")}`);
}

export function assertInitialMountGuards(demoId: string, node: HTMLElement): void {
  const focus = initialMountFocusError(document);
  if (focus) throw new Error(`${demoId} ${focus}`);
  assertRenderedGuards(demoId, node);
}

function controlLabel(control: HTMLElement): string {
  const labelled =
    control.closest("label")?.textContent?.trim() ||
    control.textContent?.trim() ||
    control.getAttribute("aria-label")?.trim() ||
    "";
  return labelled || control.tagName;
}

export function panelIdentity(node: HTMLElement): string {
  const state = node.getAttribute("data-demo-state") ?? "";
  const selected = [
    ...node.querySelectorAll<HTMLElement>(
      "[role='tab'][aria-selected='true'], [aria-pressed='true']",
    ),
  ]
    .map((element) => (element.textContent ?? "").trim())
    .join("/");
  return `${state}|${selected}`;
}

function actionOccurrence(node: HTMLElement, control: HTMLElement): number {
  const label = controlLabel(control);
  return currentActionControls(node)
    .filter((candidate) => controlLabel(candidate) === label)
    .indexOf(control);
}

async function clickAndRequireChange(
  demoId: string,
  node: HTMLElement,
  control: HTMLElement,
): Promise<void> {
  const before = fingerprint(node);
  await click(control);
  const after = fingerprint(node);
  if (after === before) {
    throw new Error(`${demoId} control "${controlLabel(control)}" is a dead control`);
  }
  assertRenderedGuards(demoId, node);
}

function panelControlKey(node: HTMLElement, control: HTMLElement): string {
  return `${panelIdentity(node)}:${control.tagName}:${control.getAttribute("role") ?? ""}:${controlLabel(control)}:${actionOccurrence(node, control)}`;
}

export async function assertPanelActionButtons(
  demoId: string,
  node: HTMLElement,
  seen: Set<string> = new Set(),
): Promise<void> {
  while (true) {
    const controls = currentActionControls(node);
    const nextIndex = controls.findIndex((control) => {
      if (seen.has(panelControlKey(node, control))) return false;
      if (isInertControl(control)) return false;
      return true;
    });
    if (nextIndex < 0) return;
    const control = controls[nextIndex];
    if (!control) return;
    seen.add(panelControlKey(node, control));
    await clickAndRequireChange(demoId, node, control);
  }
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

export async function assertLiveControls(demoId: string, node: HTMLElement): Promise<void> {
  const seenActions = new Set<string>();
  await assertPanelActionButtons(demoId, node, seenActions);

  const seen = new Set<string>();
  while (true) {
    const switches = currentModeSwitches(node);
    const nextIndex = switches.findIndex((control, index) => {
      if (seen.has(controlKey(control, index))) return false;
      if (isSelectedTab(control) || isInertControl(control)) return false;
      return true;
    });
    if (nextIndex < 0) {
      for (const [index, control] of switches.entries()) {
        seen.add(controlKey(control, index));
      }
      return;
    }
    const control = switches[nextIndex];
    if (!control) return;
    seen.add(controlKey(control, nextIndex));
    await clickAndRequireChange(demoId, node, control);
    await assertPanelActionButtons(demoId, node, seenActions);
  }
}

export async function assertDialogContract(demoId: string, node: HTMLElement): Promise<void> {
  const namedAfter = [...node.querySelectorAll<HTMLElement>("[role='tab']")].find((tab) =>
    /After/.test(tab.textContent ?? ""),
  );
  if (namedAfter) await click(namedAfter);
  assertRenderedGuards(demoId, node);

  const buttons = [...node.querySelectorAll<HTMLButtonElement>("button")].filter(
    (button) => button.getAttribute("role") !== "tab",
  );
  for (const button of buttons) {
    if (!node.contains(button)) continue;
    await click(button);
    assertRenderedGuards(demoId, node);
    const dialog = node.querySelector<HTMLElement>("[role='dialog']");
    if (!dialog) continue;
    if (!dialog.contains(document.activeElement)) {
      throw new Error(`${demoId} dialog must receive focus`);
    }
    await pressEscape();
    if (node.querySelector("[role='dialog']")) {
      throw new Error(`${demoId} dialog must close on Escape`);
    }
    if (!(document.activeElement === button || button.contains(document.activeElement ?? null))) {
      throw new Error(`${demoId} dialog must restore focus after Escape`);
    }
  }
}

export async function legacyDomOrderLiveControls(demoId: string, node: HTMLElement): Promise<void> {
  const seen = new Set<string>();
  while (true) {
    const controls = currentControls(node);
    const nextIndex = controls.findIndex((control, index) => {
      if (seen.has(controlKey(control, index))) return false;
      if (isPreviewControl(control)) return false;
      if (isSelectedTab(control)) return false;
      return true;
    });
    if (nextIndex < 0) return;
    const control = controls[nextIndex];
    if (!control) return;
    seen.add(controlKey(control, nextIndex));
    const before = fingerprint(node);
    await click(control);
    const after = fingerprint(node);
    if (after === before) {
      throw new Error(`${demoId} control "${controlLabel(control)}" is a dead control`);
    }
  }
}
