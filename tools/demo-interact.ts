import { act } from "react";
import {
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
} from "./demo-guardrails";
import { drainCapturedMountWork, releaseMountTimerCapture } from "./mount-guard";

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

function panelList(node: HTMLElement): string {
  return [...node.querySelectorAll("[data-demo-panel]")]
    .map((panel) => panel.getAttribute("data-demo-panel") ?? "")
    .join(",");
}

function pressedList(node: HTMLElement): string {
  return [...node.querySelectorAll("[aria-pressed]")]
    .map((element) => element.getAttribute("aria-pressed") ?? "")
    .join(",");
}

function currentList(node: HTMLElement): string {
  return [...node.querySelectorAll("[aria-current]")]
    .map((element) => element.getAttribute("aria-current") ?? "")
    .join(",");
}

export function modeIdentity(node: HTMLElement): string {
  return `${panelIdentity(node)}#${panelList(node)}#${pressedList(node)}#${currentList(node)}`;
}

export function resetMountScroll(): void {
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.documentElement.scrollLeft = 0;
  if (document.body) {
    document.body.scrollTop = 0;
    document.body.scrollLeft = 0;
  }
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

type ClickRecord = {
  element: Element;
  label: string;
  role: string;
  mode: string;
  demoState: string;
  id: string;
  ariaLabel: string;
  changed: boolean;
};

type ModeClicks = {
  elements: WeakSet<Element>;
  clicked: HTMLElement[];
  signatures: Map<Element, string>;
  labels: Map<Element, string>;
  clickedLabels: Set<string>;
};

type LiveScanState = {
  actionClicks: Map<string, ModeClicks>;
  switchClicks: Map<string, ModeClicks>;
  records: ClickRecord[];
  clicks: number;
};

function createLiveScanState(): LiveScanState {
  return {
    actionClicks: new Map(),
    switchClicks: new Map(),
    records: [],
    clicks: 0,
  };
}

function scanModeKey(node: HTMLElement): string {
  return modeIdentity(node);
}

function modeClicks(store: Map<string, ModeClicks>, mode: string): ModeClicks {
  const existing = store.get(mode);
  if (existing) return existing;
  const created: ModeClicks = {
    elements: new WeakSet<Element>(),
    clicked: [],
    signatures: new Map(),
    labels: new Map(),
    clickedLabels: new Set(),
  };
  store.set(mode, created);
  return created;
}

function stableControlGroup(control: HTMLElement): string | null {
  const id = control.getAttribute("id") ?? "";
  const ariaLabel = control.getAttribute("aria-label") ?? "";
  const data = [...control.attributes]
    .filter(
      (attribute) =>
        attribute.name.startsWith("data-") && !attribute.name.startsWith("data-selected"),
    )
    .map((attribute) => `${attribute.name}=${attribute.value}`)
    .join(",");
  if (!id && !ariaLabel && !data) return null;
  return `stable:${control.tagName}:${control.getAttribute("role") ?? ""}:${id}:${ariaLabel}:${data}`;
}

function controlSignature(control: HTMLElement): string {
  return `${control.tagName}:${control.getAttribute("role") ?? ""}:${controlLabel(control)}:${stableControlGroup(control) ?? ""}`;
}

function rememberClick(modeState: ModeClicks, control: HTMLElement): void {
  modeState.elements.add(control);
  modeState.clicked.push(control);
  modeState.signatures.set(control, controlSignature(control));
  modeState.labels.set(control, controlLabel(control));
  modeState.clickedLabels.add(controlLabel(control));
}

function reconcileRelabeledClicks(
  modeState: ModeClicks,
  controls: HTMLElement[],
  lastClicked: HTMLElement | null,
): void {
  for (const control of controls) {
    if (!modeState.elements.has(control)) continue;
    const previous = modeState.labels.get(control);
    const current = controlLabel(control);
    if (previous === current) continue;
    if (control === lastClicked || modeState.clickedLabels.has(current)) {
      modeState.labels.set(control, current);
      modeState.clickedLabels.add(current);
      continue;
    }
    modeState.elements.delete(control);
  }
}

function reconcileRemountedClicks(
  node: HTMLElement,
  modeState: ModeClicks,
  controls: HTMLElement[],
): void {
  const current = new Set(controls);
  for (const previous of modeState.clicked) {
    if (current.has(previous) || node.contains(previous)) continue;
    const signature = modeState.signatures.get(previous);
    if (!signature) continue;
    const replacement = controls.find(
      (control) => !modeState.elements.has(control) && controlSignature(control) === signature,
    );
    if (!replacement) continue;
    rememberClick(modeState, replacement);
  }
}

function namedControlMatch(record: ClickRecord, id: string, ariaLabel: string): boolean {
  if (id && record.id === id) return true;
  if (ariaLabel && record.ariaLabel === ariaLabel) return true;
  return false;
}

function controlIsLive(state: LiveScanState, record: ClickRecord): boolean {
  if (record.changed) return true;
  return state.records.some(
    (entry) =>
      entry.changed &&
      ((entry.element === record.element && entry.label === record.label) ||
        namedControlMatch(entry, record.id, record.ariaLabel) ||
        (entry.mode === record.mode &&
          entry.role === record.role &&
          entry.label === record.label) ||
        (entry.demoState === record.demoState &&
          entry.role === record.role &&
          entry.label === record.label)),
  );
}

function requeueUnresolvedControls(node: HTMLElement, state: LiveScanState): void {
  const modeState = modeClicks(state.actionClicks, scanModeKey(node));
  for (const control of currentActionControls(node)) {
    const id = control.getAttribute("id") ?? "";
    const ariaLabel = control.getAttribute("aria-label") ?? "";
    const live = state.records.some(
      (record) =>
        record.changed && (record.element === control || namedControlMatch(record, id, ariaLabel)),
    );
    if (live) continue;
    modeState.elements.delete(control);
  }
}

export async function assertPanelActionButtons(
  demoId: string,
  node: HTMLElement,
  state: LiveScanState = createLiveScanState(),
): Promise<void> {
  let previousControls: Set<Element> | null = null;
  let lastClicked: HTMLElement | null = null;
  while (true) {
    if (state.clicks > 240) {
      throw new Error(`${demoId} live-control scan exceeded the click budget`);
    }
    const mode = scanModeKey(node);
    const modeState = modeClicks(state.actionClicks, mode);
    const actionControls = currentActionControls(node);
    reconcileRemountedClicks(node, modeState, actionControls);
    reconcileRelabeledClicks(modeState, actionControls, lastClicked);
    const pending = actionControls.filter((control) => {
      if (modeState.elements.has(control)) return false;
      if (isInertControl(control)) return false;
      return true;
    });
    const seenControls = previousControls;
    const next =
      (seenControls
        ? pending.find((control) => control !== lastClicked && !seenControls.has(control))
        : undefined) ??
      pending.find((control) => control !== lastClicked) ??
      pending[0];
    if (!next) return;
    rememberClick(modeState, next);
    state.clicks += 1;
    const label = controlLabel(next);
    const snapshot = new Set(actionControls);
    const before = fingerprint(node);
    await click(next);
    const changed = fingerprint(node) !== before;
    state.records.push({
      element: next,
      label,
      role: next.getAttribute("role") ?? "",
      mode,
      demoState: node.getAttribute("data-demo-state") ?? "",
      id: next.getAttribute("id") ?? "",
      ariaLabel: next.getAttribute("aria-label") ?? "",
      changed,
    });
    assertRenderedGuards(demoId, node);
    if (changed) {
      previousControls = snapshot;
      lastClicked = next;
      requeueUnresolvedControls(node, state);
    } else {
      previousControls = null;
      lastClicked = next;
    }
  }
}

function deadControlError(demoId: string, state: LiveScanState): string | null {
  for (const record of state.records) {
    if (controlIsLive(state, record)) continue;
    return `${demoId} control "${record.label}" is a dead control`;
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

  while (true) {
    if (state.clicks > 240) {
      throw new Error(`${demoId} live-control scan exceeded the click budget`);
    }
    const mode = scanModeKey(node);
    const modeState = modeClicks(state.switchClicks, mode);
    const switches = currentModeSwitches(node);
    reconcileRemountedClicks(node, modeState, switches);
    const next = switches.find((control) => {
      if (modeState.elements.has(control)) return false;
      if (isActiveModeSwitch(control) || isInertControl(control)) return false;
      return true;
    });
    if (!next) break;
    rememberClick(modeState, next);
    state.clicks += 1;
    await clickAndRequireChange(demoId, node, next);
    await assertPanelActionButtons(demoId, node, state);
  }

  const dead = deadControlError(demoId, state);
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
