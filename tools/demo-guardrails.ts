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

export function assertRenderedGuards(demoId: string, node: HTMLElement): void {
  const nested = nestedDemoPanelError(node);
  if (nested) throw new Error(`${demoId} ${nested}`);
  const dialogErrors = openDialogNameErrors(node, document);
  if (dialogErrors.length) throw new Error(`${demoId} ${dialogErrors.join("; ")}`);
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

export const beginMountProbe = installMountProbe;
