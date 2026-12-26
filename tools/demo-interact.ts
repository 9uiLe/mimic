import { act } from "react";
import {
  drainCapturedMountWork,
  initialMountFocusError,
  installMountProbe,
  isActiveModeSwitch,
  isInertControl,
  isModeSwitchControl,
  isPreviewControl,
  isSelectedTab,
  type MountProbeState,
  mountScrollError,
  nestedDemoPanelError,
  OPEN_DIALOG_SELECTOR,
  openDialogNameErrors,
  releaseMountTimerCapture,
} from "./demo-guardrails";

export function fingerprint(root: HTMLElement): string {
  const fields: string[] = [];
  for (const element of root.querySelectorAll("input, button, [role='tab']")) {
    if ("checked" in element && "type" in element) {
      const input = element as HTMLInputElement;
      fields.push(`${input.type}:${input.checked}:${input.value}`);
      continue;
    }
    fields.push(
      `${element.getAttribute("aria-selected") ?? ""}:${element.getAttribute("aria-pressed") ?? ""}:${element.textContent ?? ""}`,
    );
  }
  return `${root.getAttribute("data-demo-state") ?? ""}|${fields.join("|")}|${root.innerHTML}`;
}

export function structuralPath(root: HTMLElement, control: HTMLElement): string {
  const parts: string[] = [];
  let current: HTMLElement | null = control;
  while (current && current !== root) {
    const parent: HTMLElement | null = current.parentElement;
    if (!parent) break;
    parts.push(`${current.tagName}:${[...parent.children].indexOf(current)}`);
    current = parent;
  }
  return parts.reverse().join("/");
}

function controlIdentityBase(root: HTMLElement, control: HTMLElement): string {
  const id = control.getAttribute("id") ?? "";
  const ariaLabel = control.getAttribute("aria-label") ?? "";
  const data = [...control.attributes]
    .filter(
      (attribute) =>
        attribute.name.startsWith("data-") && !attribute.name.startsWith("data-selected"),
    )
    .map((attribute) => `${attribute.name}=${attribute.value}`)
    .join(",");
  if (id || ariaLabel || data) {
    return `stable:${control.tagName}:${control.getAttribute("role") ?? ""}:${id}:${ariaLabel}:${data}`;
  }
  const panel = control.closest("[data-demo-panel]");
  if (panel instanceof HTMLElement && root.contains(panel)) {
    return `panel:${panel.getAttribute("data-demo-panel") ?? ""}:${structuralPath(panel, control)}`;
  }
  return `root:${structuralPath(root, control)}`;
}

export function controlIdentity(root: HTMLElement, control: HTMLElement): string {
  return identityMap(root).get(control) ?? `${controlIdentityBase(root, control)}:0`;
}

function identityMap(
  root: HTMLElement,
  controls = currentControls(root),
): Map<HTMLElement, string> {
  const counts = new Map<string, number>();
  const identities = new Map<HTMLElement, string>();
  for (const control of controls) {
    const base = controlIdentityBase(root, control);
    const occurrence = counts.get(base) ?? 0;
    counts.set(base, occurrence + 1);
    identities.set(control, `${base}:${occurrence}`);
  }
  return identities;
}

export function controlKey(control: HTMLElement, index: number): string {
  return `${control.tagName}:${control.getAttribute("role") ?? ""}:${index}:${structuralPath(control.ownerDocument.body, control)}`;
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

export function beginMountProbe(): {
  state: MountProbeState;
  restore: () => void;
} {
  return installMountProbe(window as unknown as Parameters<typeof installMountProbe>[0]);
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

function controlLabel(control: HTMLElement): string {
  const labelled =
    control.getAttribute("aria-label")?.trim() ||
    control.closest("label")?.textContent?.trim() ||
    control.textContent?.trim() ||
    "";
  return labelled || control.tagName;
}

export function modeSignature(node: HTMLElement): string {
  const panels = [...node.querySelectorAll("[data-demo-panel]")]
    .map((panel) => panel.getAttribute("data-demo-panel") ?? "")
    .join(",");
  return `${panelIdentity(node)}|${panels}`;
}

export function panelIdentity(node: HTMLElement): string {
  const state = node.getAttribute("data-demo-state") ?? "";
  const selected = [...node.querySelectorAll<HTMLElement>("[role='tablist']")]
    .map((list) => {
      const tabs = [...list.querySelectorAll<HTMLElement>("[role='tab'], button")];
      return String(tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true"));
    })
    .join(",");
  return `${state}|${selected}`;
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

type LiveScanState = {
  seenElements: WeakMap<Element, string>;
  seenKeys: Set<string>;
  live: Map<string, boolean>;
  clicks: number;
  preferNew: boolean;
  previousIdentities: Set<string>;
};

function createLiveScanState(): LiveScanState {
  return {
    seenElements: new WeakMap(),
    seenKeys: new Set(),
    live: new Map(),
    clicks: 0,
    preferNew: false,
    previousIdentities: new Set(),
  };
}

export async function assertPanelActionButtons(
  demoId: string,
  node: HTMLElement,
  state: LiveScanState = createLiveScanState(),
): Promise<void> {
  while (true) {
    if (state.clicks > 240) {
      throw new Error(`${demoId} live-control scan exceeded the click budget`);
    }
    const controls = currentControls(node);
    const identities = identityMap(node, controls);
    const actionControls = controls.filter(
      (control) => !isPreviewControl(control) && !isModeSwitchControl(control),
    );
    const pending = actionControls.filter((control) => {
      const mode = panelIdentity(node);
      if (state.seenElements.get(control) === mode) return false;
      const modeKey = `${mode}:${identities.get(control) ?? controlIdentity(node, control)}`;
      if (state.seenKeys.has(modeKey)) return false;
      if (isInertControl(control)) return false;
      return true;
    });
    const next =
      (state.preferNew
        ? pending.find(
            (control) =>
              !state.previousIdentities.has(
                identities.get(control) ?? controlIdentity(node, control),
              ),
          )
        : undefined) ?? pending[0];
    if (!next) {
      state.preferNew = false;
      return;
    }
    const key = identities.get(next) ?? controlIdentity(node, next);
    const mode = panelIdentity(node);
    const modeKey = `${mode}:${key}`;
    const identitiesBefore = new Set(
      actionControls.map((control) => identities.get(control) ?? controlIdentity(node, control)),
    );
    state.seenElements.set(next, mode);
    state.seenKeys.add(modeKey);
    state.clicks += 1;
    const before = fingerprint(node);
    const modeBefore = modeSignature(node);
    await click(next);
    const changed = fingerprint(node) !== before;
    state.live.set(key, (state.live.get(key) ?? false) || changed);
    assertRenderedGuards(demoId, node);
    if (modeSignature(node) !== modeBefore) {
      state.preferNew = true;
      state.previousIdentities = identitiesBefore;
      requeueUnresolvedControls(node, state);
    }
  }
}

function requeueUnresolvedControls(node: HTMLElement, state: LiveScanState): void {
  const mode = panelIdentity(node);
  const identities = identityMap(node);
  for (const control of currentActionControls(node)) {
    const identity = identities.get(control) ?? controlIdentity(node, control);
    if (state.live.get(identity)) continue;
    state.seenElements.delete(control);
    state.seenKeys.delete(`${mode}:${identity}`);
  }
}

function deadControlError(demoId: string, node: HTMLElement, state: LiveScanState): string | null {
  for (const [key, changed] of state.live) {
    if (changed) continue;
    const identities = identityMap(node);
    const sample = currentActionControls(node).find(
      (control) => (identities.get(control) ?? controlIdentity(node, control)) === key,
    );
    const label = sample ? controlLabel(sample) : key;
    return `${demoId} control "${label}" is a dead control`;
  }
  return null;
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
  const state = createLiveScanState();
  await assertPanelActionButtons(demoId, node, state);

  const seenSwitchKeys = new Set<string>();
  while (true) {
    if (state.clicks > 240) {
      throw new Error(`${demoId} live-control scan exceeded the click budget`);
    }
    const switches = currentModeSwitches(node);
    const identities = identityMap(node);
    const next = switches.find((control) => {
      const identity = identities.get(control) ?? controlIdentity(node, control);
      if (seenSwitchKeys.has(`${panelIdentity(node)}:${identity}`)) {
        return false;
      }
      if (isActiveModeSwitch(control) || isInertControl(control)) return false;
      return true;
    });
    if (!next) break;
    seenSwitchKeys.add(
      `${panelIdentity(node)}:${identities.get(next) ?? controlIdentity(node, next)}`,
    );
    state.clicks += 1;
    await clickAndRequireChange(demoId, node, next);
    await assertPanelActionButtons(demoId, node, state);
  }

  const dead = deadControlError(demoId, node, state);
  if (dead) throw new Error(dead);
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
