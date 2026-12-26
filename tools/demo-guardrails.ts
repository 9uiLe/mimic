import { BUN_MOUNT_GUARD_CONFIG, installMountGuard, type MountProbeState } from "./mount-guard";

export type { MountProbeState };

export const NESTED_DEMO_PANEL_SELECTOR = "[data-demo-panel] [data-demo-panel]";

export type PageLoadGuardState = {
  scrollY: number;
  activeElementIsBody: boolean;
  nestedDemoPanel: boolean;
  unrequestedFocusWithoutPreventScroll?: number;
  unrequestedScroll?: number;
};

function describeNode(node: Element): string {
  const role = node.getAttribute("role");
  const tag = node.tagName.toLowerCase();
  const id = node.getAttribute("id");
  return [tag, role ? `role=${role}` : null, id ? `#${id}` : null].filter(Boolean).join("");
}

export function initialMountFocusError(doc: Document): string | null {
  if (doc.activeElement === doc.body || doc.activeElement === null) return null;
  const active = doc.activeElement;
  const detail = active ? describeNode(active) : "null";
  return `GR-008 initial mount must leave focus on document.body, found ${detail}`;
}

export function mountScrollError(state: MountProbeState): string | null {
  if (state.focusWithoutPreventScroll > 0) {
    return "GR-008 initial mount must not call focus without preventScroll: true";
  }
  if (state.scrollCalls > 0) {
    return "GR-008 initial mount must not call scrollIntoView, scrollTo, scroll, scrollBy, or mutate scrollTop/scrollLeft";
  }
  return null;
}

export function pageLoadGuardError(state: PageLoadGuardState): string | null {
  if (state.scrollY !== 0) {
    return `GR-008 page load must keep window.scrollY === 0, found ${state.scrollY}`;
  }
  if (!state.activeElementIsBody) {
    return "GR-008 page load must leave document.activeElement === document.body";
  }
  if ((state.unrequestedFocusWithoutPreventScroll ?? 0) > 0) {
    return "GR-008 page load must not call focus without preventScroll: true before user input";
  }
  if ((state.unrequestedScroll ?? 0) > 0) {
    return "GR-008 page load must not call scrollIntoView, scrollTo, scroll, scrollBy, or mutate scrollTop/scrollLeft before user input";
  }
  if (state.nestedDemoPanel) {
    return "GR-011 nested [data-demo-panel] [data-demo-panel] is forbidden";
  }
  return null;
}

export function nestedDemoPanelError(root: ParentNode): string | null {
  const nested = root.querySelector(NESTED_DEMO_PANEL_SELECTOR);
  if (!nested) return null;
  return `GR-011 nested demo panel is forbidden: ${describeNode(nested)}`;
}

function labelledByIsValid(dialog: Element, doc: Document): boolean {
  const labelledBy = dialog.getAttribute("aria-labelledby")?.trim() ?? "";
  if (!labelledBy) return false;
  const ids = labelledBy.split(/\s+/).filter(Boolean);
  if (ids.length === 0) return false;
  return ids.every((id) => {
    const target = doc.getElementById(id);
    return Boolean(target && (target.textContent ?? "").trim());
  });
}

export function dialogAccessibleNameError(dialog: Element, doc: Document): string | null {
  const label = dialog.getAttribute("aria-label")?.trim() ?? "";
  if (label) return null;
  if (labelledByIsValid(dialog, doc)) return null;
  return `GR-010 ${describeNode(dialog)} needs a non-empty aria-label or a valid aria-labelledby`;
}

export const OPEN_DIALOG_SELECTOR = "[role='dialog'], [role='alertdialog'], dialog[open]";

export function openDialogs(root: ParentNode): Element[] {
  return [...root.querySelectorAll(OPEN_DIALOG_SELECTOR)];
}

export function openDialogNameErrors(root: ParentNode, doc: Document): string[] {
  return openDialogs(root)
    .map((dialog) => dialogAccessibleNameError(dialog, doc))
    .filter((error): error is string => error !== null);
}

const MODE_SWITCH_LABEL = /^(改善前|改善後)$|^(Before|After)(?:$|[（(])/;

function controlSwitchLabel(control: Element): string {
  return (control.getAttribute("aria-label") || control.textContent || "").trim();
}

function isAriaCurrentNavButton(control: Element): boolean {
  if (control.tagName !== "BUTTON") return false;
  if (control.hasAttribute("aria-current")) return true;
  const parent = control.parentElement;
  if (!parent) return false;
  return [...parent.children].some(
    (sibling) => sibling.tagName === "BUTTON" && sibling.hasAttribute("aria-current"),
  );
}

export function isModeSwitchControl(control: Element): boolean {
  if (control.hasAttribute("data-demo-mode")) return true;
  if (control.getAttribute("role") === "tab") return true;
  if (control.closest("[role='tablist']") && control.tagName === "BUTTON") return true;
  if (isAriaCurrentNavButton(control)) return true;
  return MODE_SWITCH_LABEL.test(controlSwitchLabel(control));
}

export function isPreviewControl(control: Element): boolean {
  return control.getAttribute("data-demo-intentional") === "preview";
}

export function isSelectedTab(control: Element): boolean {
  return control.getAttribute("role") === "tab" && control.getAttribute("aria-selected") === "true";
}

export function isActiveModeSwitch(control: Element): boolean {
  if (isSelectedTab(control)) return true;
  const current = control.getAttribute("aria-current");
  if (current !== null && current !== "false") return true;
  if (isModeSwitchControl(control) && control.getAttribute("aria-pressed") === "true") return true;
  const mode = control.getAttribute("data-demo-mode");
  if (mode === null) return false;
  const root = control.closest("[data-demo-state]");
  return root?.getAttribute("data-demo-state") === mode;
}

function isSelectedRadio(control: Element): boolean {
  if (control.getAttribute("role") === "radio" && control.getAttribute("aria-checked") === "true") {
    return true;
  }
  return (
    control instanceof HTMLInputElement &&
    control.type === "radio" &&
    (control.checked || control.getAttribute("aria-checked") === "true")
  );
}

export function isInertControl(control: Element): boolean {
  if (control.hasAttribute("disabled")) return true;
  if (control.getAttribute("aria-disabled") === "true") return true;
  if (control.closest("[inert], [aria-hidden='true']")) return true;
  return isSelectedRadio(control);
}

export {
  BUN_MOUNT_GUARD_CONFIG,
  drainCapturedMountWork,
  installMountGuard,
  MOUNT_GUARD_CONFIG,
  releaseMountTimerCapture,
} from "./mount-guard";

export function installMountProbe(win: Window = window): {
  state: MountProbeState;
  restore: () => void;
} {
  const installed = installMountGuard(
    BUN_MOUNT_GUARD_CONFIG,
    win as unknown as Parameters<typeof installMountGuard>[1],
  );
  return { state: installed.probe, restore: installed.restore };
}
