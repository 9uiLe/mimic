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
  return modeIdentity(node);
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
  return currentModeSwitches(node)
    .filter((element) => element.hasAttribute("aria-pressed"))
    .map((element) => element.getAttribute("aria-pressed") ?? "")
    .join(",");
}

function currentList(node: HTMLElement): string {
  return currentModeSwitches(node)
    .filter((element) => element.hasAttribute("aria-current"))
    .map((element) => `${controlLabel(element)}:${element.getAttribute("aria-current") ?? ""}`)
    .join(",");
}

function selectedList(node: HTMLElement): string {
  return currentModeSwitches(node)
    .filter((element) => element.hasAttribute("aria-selected"))
    .map((element) => element.getAttribute("aria-selected") ?? "")
    .join(",");
}

function switcherSignature(node: HTMLElement): string {
  return currentModeSwitches(node)
    .map((control) =>
      [
        controlLabel(control),
        control.getAttribute("aria-pressed") ?? "",
        control.getAttribute("aria-selected") ?? "",
        control.getAttribute("aria-current") ?? "",
        control.getAttribute("data-demo-mode") ?? "",
      ].join(":"),
    )
    .join(",");
}

function stableControlLabel(control: HTMLElement): string {
  return controlLabel(control).replace(/\d+/g, "#");
}

function actionSignature(node: HTMLElement): string {
  return currentActionControls(node)
    .map((control) => `${control.getAttribute("role") ?? ""}:${stableControlLabel(control)}`)
    .join(",");
}

function dialogSignature(node: HTMLElement): string {
  return [...node.querySelectorAll(OPEN_DIALOG_SELECTOR)]
    .map((dialog) => dialog.getAttribute("aria-label") ?? dialog.getAttribute("role") ?? "dialog")
    .join(",");
}

export function baseModeIdentity(node: HTMLElement): string {
  return [
    panelIdentity(node),
    panelList(node),
    pressedList(node),
    currentList(node),
    selectedList(node),
    switcherSignature(node),
    dialogSignature(node),
  ].join("#");
}

export function modeIdentity(node: HTMLElement): string {
  return `${baseModeIdentity(node)}#${actionSignature(node)}`;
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

type ClickRecord = {
  element: Element;
  label: string;
  path: string;
  mode: string;
  occurrence: number;
  changed: boolean;
  switcher: boolean;
};

type HistoryClick = {
  label: string;
  occurrence: number;
  switcher: boolean;
  moved: boolean;
};

type ModeClicks = {
  elements: WeakMap<Element, Set<string>>;
  revalidated: WeakSet<Element>;
  keys: Set<string>;
  labels: Set<string>;
  sawRemoval: boolean;
};

type LiveScanState = {
  actionClicks: Map<string, ModeClicks>;
  switchClicks: Map<string, ModeClicks>;
  records: ClickRecord[];
  clicks: number;
  reachedModes: Set<string>;
  heldMode: string | null;
  heldBase: string | null;
  heldActionCount: number;
  lastClickWasAction: boolean;
  lastClickChangedScreen: boolean;
  discoveredSwitchers: WeakSet<Element>;
  previousSwitcherLabels: Set<string> | null;
  exploredModes: Set<string>;
  history: HistoryClick[];
  reset: (() => Promise<HTMLElement>) | null;
  cursor: { node: HTMLElement } | null;
};

function createLiveScanState(): LiveScanState {
  return {
    actionClicks: new Map(),
    switchClicks: new Map(),
    records: [],
    clicks: 0,
    reachedModes: new Set(),
    heldMode: null,
    heldBase: null,
    heldActionCount: 0,
    lastClickWasAction: false,
    lastClickChangedScreen: false,
    discoveredSwitchers: new WeakSet<Element>(),
    previousSwitcherLabels: null,
    exploredModes: new Set(),
    history: [],
    reset: null,
    cursor: null,
  };
}

function modeClicks(store: Map<string, ModeClicks>, mode: string): ModeClicks {
  const existing = store.get(mode);
  if (existing) return existing;
  const created: ModeClicks = {
    elements: new WeakMap<Element, Set<string>>(),
    revalidated: new WeakSet<Element>(),
    keys: new Set(),
    labels: new Set(),
    sawRemoval: false,
  };
  store.set(mode, created);
  return created;
}

function scanModeKey(node: HTMLElement, state: LiveScanState): string {
  const base = baseModeIdentity(node);
  const full = modeIdentity(node);
  const actionCount = currentActionControls(node).length;
  if (state.heldMode && state.heldBase === base && !state.lastClickChangedScreen) {
    state.heldActionCount = actionCount;
    return state.heldMode;
  }
  state.heldMode = full;
  state.heldBase = base;
  state.heldActionCount = actionCount;
  state.reachedModes.add(full);
  return full;
}

function clickedIdentity(control: HTMLElement): string {
  return `${control.getAttribute("role") ?? ""}\0${controlLabel(control)}`;
}

function clickKey(
  node: HTMLElement,
  control: HTMLElement,
  identity = clickedIdentity(control),
): string {
  return `${structuralPath(node, control)}::${identity}`;
}

function labelOccurrenceKey(node: HTMLElement, control: HTMLElement): string {
  const label = controlLabel(control);
  const occurrence = currentControls(node)
    .filter((candidate) => controlLabel(candidate) === label)
    .indexOf(control);
  return `${label}::${occurrence}`;
}

function rememberClick(
  modeState: ModeClicks,
  node: HTMLElement,
  control: HTMLElement,
  identity = clickedIdentity(control),
  labelKey = labelOccurrenceKey(node, control),
): void {
  const seen = modeState.elements.get(control) ?? new Set<string>();
  seen.add(identity);
  modeState.elements.set(control, seen);
  modeState.keys.add(clickKey(node, control, identity));
  modeState.labels.add(labelKey);
}

function controlWasClicked(
  modeState: ModeClicks,
  node: HTMLElement,
  control: HTMLElement,
): boolean {
  const identity = clickedIdentity(control);
  if (modeState.revalidated.has(control)) return true;
  return (
    modeState.elements.get(control)?.has(identity) === true ||
    modeState.keys.has(clickKey(node, control, identity)) ||
    modeState.labels.has(labelOccurrenceKey(node, control))
  );
}

function switcherLabels(node: HTMLElement, state: LiveScanState): Set<string> {
  return new Set(
    currentControls(node)
      .filter((control) => isScanSwitcher(control, state) && !isPreviewControl(control))
      .map((control) => controlLabel(control)),
  );
}

function isScanSwitcher(control: HTMLElement, state: LiveScanState): boolean {
  return isModeSwitchControl(control) || state.discoveredSwitchers.has(control);
}

function pendingActions(
  node: HTMLElement,
  modeState: ModeClicks,
  state: LiveScanState,
): HTMLElement[] {
  const pending = currentControls(node).filter((control) => {
    if (isPreviewControl(control) || isScanSwitcher(control, state)) return false;
    if (controlWasClicked(modeState, node, control)) return false;
    if (isInertControl(control)) return false;
    return true;
  });
  const dialog = node.querySelector(OPEN_DIALOG_SELECTOR);
  if (!(dialog instanceof HTMLElement)) return pending;
  return [
    ...pending.filter((control) => dialog.contains(control)),
    ...pending.filter((control) => !dialog.contains(control)),
  ];
}

function pendingSwitchers(
  node: HTMLElement,
  modeState: ModeClicks,
  state: LiveScanState,
  mode: string,
): HTMLElement[] {
  return currentControls(node).filter((control) => {
    if (!isScanSwitcher(control, state) || isPreviewControl(control)) return false;
    if (controlWasClicked(modeState, node, control)) return false;
    if (isInertControl(control)) return false;
    if (isActiveModeSwitch(control)) return false;
    const path = structuralPath(node, control);
    const alreadyLive = state.records.some(
      (record) => record.switcher && record.mode === mode && record.path === path && record.changed,
    );
    return !alreadyLive;
  });
}

async function recordClick(
  demoId: string,
  node: HTMLElement,
  state: LiveScanState,
  control: HTMLElement,
  mode: string,
  switcher: boolean,
): Promise<boolean> {
  if (state.clicks > 240) {
    throw new Error(`${demoId} live-control scan exceeded the click budget`);
  }
  state.clicks += 1;
  const label = controlLabel(control);
  const path = structuralPath(node, control);
  const occurrence = currentControls(node)
    .filter((candidate) => controlLabel(candidate) === label)
    .indexOf(control);
  const before = fingerprint(node);
  const baseBefore = baseModeIdentity(node);
  await click(control);
  const changed = fingerprint(node) !== before;
  state.records.push({
    element: control,
    label,
    path,
    mode,
    occurrence,
    changed,
    switcher,
  });
  assertRenderedGuards(demoId, node);
  state.lastClickWasAction = !switcher;
  const baseChanged = baseModeIdentity(node) !== baseBefore;
  state.lastClickChangedScreen = changed && (baseChanged || switcher);
  state.history.push({
    label,
    occurrence,
    switcher,
    moved: switcher || baseChanged,
  });
  if (!switcher && changed && baseChanged) {
    state.discoveredSwitchers.add(control);
  }
  return changed;
}

function findHistoryControl(
  node: HTMLElement,
  label: string,
  occurrence: number,
): HTMLElement | null {
  return (
    currentControls(node).filter((control) => controlLabel(control) === label)[occurrence] ?? null
  );
}

async function replayClicks(
  node: HTMLElement,
  steps: readonly HistoryClick[],
): Promise<HTMLElement> {
  let current = node;
  const host = current.parentElement;
  for (const step of steps) {
    const control = findHistoryControl(current, step.label, step.occurrence);
    if (!control) {
      throw new Error(`live-control reset could not replay "${step.label}"`);
    }
    await click(control);
    if (!current.isConnected && host) {
      const next = host.querySelector("[data-demo-id]");
      if (next instanceof HTMLElement) current = next;
    }
  }
  return current;
}

async function retryUnchangedAction(
  demoId: string,
  state: LiveScanState,
  record: ClickRecord,
): Promise<void> {
  if (!state.reset || !state.cursor || record.changed || record.switcher) return;
  const prefix = state.history.slice(0, -1).filter((step) => step.switcher || step.moved);
  let fresh = await state.reset();
  fresh = await replayClicks(fresh, prefix);
  const target = findHistoryControl(fresh, record.label, record.occurrence);
  if (!target || isInertControl(target)) {
    state.cursor.node = await replayClicks(await state.reset(), state.history);
    return;
  }
  const before = fingerprint(fresh);
  await click(target);
  if (fingerprint(fresh) !== before) record.changed = true;
  assertRenderedGuards(demoId, fresh);
  fresh = await state.reset();
  state.cursor.node = await replayClicks(fresh, state.history);
  state.heldMode = null;
  state.heldBase = null;
}

export async function assertPanelActionButtons(
  demoId: string,
  node: HTMLElement,
  state: LiveScanState = createLiveScanState(),
): Promise<void> {
  while (true) {
    const mode = scanModeKey(node, state);
    const clickMode = mode;
    const modeState = modeClicks(state.actionClicks, clickMode);
    const next = pendingActions(node, modeState, state)[0];
    if (!next) return;
    const countBefore = currentControls(node).length;
    const identity = clickedIdentity(next);
    const labelKey = labelOccurrenceKey(node, next);
    const relabelled = modeState.elements.has(next) && !modeState.elements.get(next)?.has(identity);
    rememberClick(modeState, node, next, identity, labelKey);
    let changed = await recordClick(demoId, node, state, next, clickMode, false);
    if (relabelled) modeState.revalidated.add(next);
    const recorded = state.records[state.records.length - 1];
    if (!changed && recorded) {
      await retryUnchangedAction(demoId, state, recorded);
      changed = recorded.changed;
      if (state.cursor) node = state.cursor.node;
    }
    const clicks = modeClicks(state.actionClicks, clickMode);
    if (currentControls(node).length < countBefore) clicks.sawRemoval = true;
    if (node.contains(next)) {
      rememberClick(clicks, node, next, identity, labelKey);
    }
    if (changed) requeueUnchangedActions(node, state, clickMode);
  }
}

function controlIsLive(record: ClickRecord): boolean {
  return record.changed;
}

function deadControlError(demoId: string, state: LiveScanState): string | null {
  for (const record of state.records) {
    if (record.switcher) {
      if (record.changed || isActiveModeSwitch(record.element)) continue;
      const everChanged = state.records.some(
        (entry) =>
          entry.switcher &&
          entry.changed &&
          entry.path === record.path &&
          entry.label === record.label,
      );
      if (!everChanged) return `${demoId} control "${record.label}" is a dead control`;
      continue;
    }
    if (controlIsLive(record)) continue;
    return `${demoId} control "${record.label}" is a dead control`;
  }
  return null;
}

function requeueUnchangedActions(node: HTMLElement, state: LiveScanState, mode: string): void {
  const modeState = modeClicks(state.actionClicks, mode);
  for (const control of currentControls(node)) {
    if (isPreviewControl(control) || isScanSwitcher(control, state) || isInertControl(control)) {
      continue;
    }
    const path = structuralPath(node, control);
    const label = controlLabel(control);
    const occurrence = currentControls(node)
      .filter((candidate) => controlLabel(candidate) === label)
      .indexOf(control);
    const live = state.records.some(
      (record) =>
        !record.switcher &&
        record.mode === mode &&
        record.changed &&
        ((record.label === label && record.occurrence === occurrence) ||
          (record.path === path &&
            (record.label === label || record.element === control || !modeState.sawRemoval))),
    );
    if (live) continue;
    const identity = clickedIdentity(control);
    modeState.elements.get(control)?.delete(identity);
    modeState.revalidated.delete(control);
    modeState.keys.delete(clickKey(node, control, identity));
    modeState.labels.delete(labelOccurrenceKey(node, control));
  }
}

function currentScreenMode(node: HTMLElement, state: LiveScanState): string {
  const held = state.heldMode;
  if (held && state.heldBase === baseModeIdentity(node)) return held;
  return modeIdentity(node);
}

function unclickedControlError(
  demoId: string,
  node: HTMLElement,
  state: LiveScanState,
): string | null {
  const mode = currentScreenMode(node, state);
  const leftoverActions = pendingActions(node, modeClicks(state.actionClicks, mode), state);
  if (leftoverActions[0]) {
    return `${demoId} control "${controlLabel(leftoverActions[0])}" was not clicked`;
  }
  const leftoverSwitchers = pendingSwitchers(
    node,
    modeClicks(state.switchClicks, mode),
    state,
    mode,
  );
  if (leftoverSwitchers[0]) {
    return `${demoId} control "${controlLabel(leftoverSwitchers[0])}" was not clicked`;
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

export async function assertLiveControls(
  demoId: string,
  node: HTMLElement,
  reset?: () => Promise<HTMLElement>,
): Promise<HTMLElement> {
  const state = createLiveScanState();
  state.reset = reset ?? null;
  state.cursor = { node };
  const noopSwitchers = new Set<string>();

  while (true) {
    if (state.clicks > 240) {
      throw new Error(`${demoId} live-control scan exceeded the click budget`);
    }
    node = state.cursor.node;
    await assertPanelActionButtons(demoId, node, state);
    node = state.cursor.node;
    const mode = scanModeKey(node, state);
    state.exploredModes.add(mode);
    const modeState = modeClicks(state.switchClicks, mode);
    const pending = pendingSwitchers(node, modeState, state, mode);
    const previous = state.previousSwitcherLabels;
    const next =
      (previous ? pending.find((control) => !previous.has(controlLabel(control))) : undefined) ??
      pending[0];
    if (!next) break;
    const labelsBefore = switcherLabels(node, state);
    rememberClick(modeState, node, next, clickedIdentity(next), labelOccurrenceKey(node, next));
    const path = structuralPath(node, next);
    const changed = await recordClick(demoId, node, state, next, mode, true);
    if (changed) state.previousSwitcherLabels = labelsBefore;
    if (!changed) {
      const key = `${mode}:${path}`;
      if (noopSwitchers.has(key) || isActiveModeSwitch(next)) {
        throw new Error(`${demoId} control "${controlLabel(next)}" is a dead control`);
      }
      noopSwitchers.add(key);
    }
  }

  node = state.cursor.node;
  await assertPanelActionButtons(demoId, node, state);
  node = state.cursor.node;
  const leftover = unclickedControlError(demoId, node, state);
  if (leftover) throw new Error(leftover);
  if (
    pendingActions(node, modeClicks(state.actionClicks, currentScreenMode(node, state)), state)
      .length
  ) {
    throw new Error(`${demoId} reached a mode without exhausting its action controls`);
  }
  const dead = deadControlError(demoId, state);
  if (dead) throw new Error(dead);
  return node;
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
