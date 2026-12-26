export const NESTED_DEMO_PANEL_SELECTOR = "[data-demo-panel] [data-demo-panel]";

export type PageLoadGuardState = {
  scrollY: number;
  activeElementIsBody: boolean;
  nestedDemoPanel: boolean;
};

function describeNode(node: Element): string {
  const role = node.getAttribute("role");
  const tag = node.tagName.toLowerCase();
  const id = node.getAttribute("id");
  return [tag, role ? `role=${role}` : null, id ? `#${id}` : null].filter(Boolean).join("");
}

export function initialMountFocusError(doc: Document): string | null {
  if (doc.activeElement === doc.body) return null;
  const active = doc.activeElement;
  const detail = active ? describeNode(active) : "null";
  return `GR-008 initial mount must leave focus on document.body, found ${detail}`;
}

export function pageLoadGuardError(state: PageLoadGuardState): string | null {
  if (state.scrollY !== 0) {
    return `GR-008 page load must keep window.scrollY === 0, found ${state.scrollY}`;
  }
  if (!state.activeElementIsBody) {
    return "GR-008 page load must leave document.activeElement === document.body";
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

export function openDialogs(root: ParentNode): Element[] {
  const found = new Set<Element>();
  for (const dialog of root.querySelectorAll("[role='dialog']")) found.add(dialog);
  for (const dialog of root.querySelectorAll("dialog[open]")) found.add(dialog);
  return [...found];
}

export function openDialogNameErrors(root: ParentNode, doc: Document): string[] {
  return openDialogs(root)
    .map((dialog) => dialogAccessibleNameError(dialog, doc))
    .filter((error): error is string => error !== null);
}

export function isModeSwitchControl(control: Element): boolean {
  if (control.getAttribute("role") === "tab") return true;
  if (control.hasAttribute("aria-pressed")) return true;
  const label = (control.textContent ?? "").trim();
  return /^(Before|After)\b/.test(label) || /Before（|After（/.test(label);
}

export function isPreviewControl(control: Element): boolean {
  return control.getAttribute("data-demo-intentional") === "preview";
}

export function isSelectedTab(control: Element): boolean {
  return control.getAttribute("role") === "tab" && control.getAttribute("aria-selected") === "true";
}

export function isInertControl(control: Element): boolean {
  if (control.hasAttribute("disabled")) return true;
  if (control.getAttribute("aria-disabled") === "true") return true;
  if (control.getAttribute("aria-selected") === "true") return true;
  if (control.closest("[inert], [aria-hidden='true']")) return true;
  const current = control.getAttribute("aria-current");
  return current === "page" || current === "true" || current === "location";
}
