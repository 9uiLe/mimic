export const NESTED_DEMO_PANEL_SELECTOR = "[data-demo-panel] [data-demo-panel]";

export type PageLoadGuardState = {
  scrollY: number;
  activeElementIsBody: boolean;
  nestedDemoPanel: boolean;
  unrequestedFocusWithoutPreventScroll?: number;
  unrequestedScroll?: number;
};

export type MountProbeState = {
  focusWithoutPreventScroll: number;
  scrollCalls: number;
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
    return "GR-008 initial mount must not call scrollIntoView, scrollTo, or scrollBy";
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
    return "GR-008 page load must not call scrollIntoView, scrollTo, or scrollBy before user input";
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

export function isModeSwitchControl(control: Element): boolean {
  if (control.hasAttribute("data-demo-mode")) return true;
  if (control.getAttribute("role") === "tab") return true;
  if (control.hasAttribute("aria-selected")) return true;
  return Boolean(control.closest("[role='tablist']") && control.tagName === "BUTTON");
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
  if (control.getAttribute("aria-pressed") === "true") return true;
  if (control.getAttribute("aria-checked") === "true") return true;
  if (control.closest("[inert], [aria-hidden='true']")) return true;
  const current = control.getAttribute("aria-current");
  return current === "page" || current === "true" || current === "location";
}

type FocusFn = (this: unknown, options?: { preventScroll?: boolean }) => void;
type ScrollIntoViewFn = (this: unknown, arg?: unknown) => void;
type ProbeWindow = {
  HTMLElement: { prototype: { focus: FocusFn } };
  SVGElement?: { prototype: { focus: FocusFn } };
  Element: { prototype: { scrollIntoView: ScrollIntoViewFn } };
  scrollTo: (...args: unknown[]) => void;
  scrollBy: (...args: unknown[]) => void;
};

export function installMountProbe(win: ProbeWindow): {
  state: MountProbeState;
  restore: () => void;
} {
  const state: MountProbeState = { focusWithoutPreventScroll: 0, scrollCalls: 0 };
  const htmlFocus = win.HTMLElement.prototype.focus;
  const svgFocus = win.SVGElement?.prototype.focus;
  const elementScroll = win.Element.prototype.scrollIntoView;
  const scrollTo = win.scrollTo.bind(win);
  const scrollBy = win.scrollBy.bind(win);

  win.HTMLElement.prototype.focus = function focus(options?: { preventScroll?: boolean }) {
    if (options?.preventScroll !== true) state.focusWithoutPreventScroll += 1;
    return htmlFocus.call(this, options);
  };
  if (win.SVGElement && typeof svgFocus === "function") {
    win.SVGElement.prototype.focus = function focus(options?: { preventScroll?: boolean }) {
      if (options?.preventScroll !== true) state.focusWithoutPreventScroll += 1;
      return svgFocus.call(this, options);
    };
  }
  win.Element.prototype.scrollIntoView = function scrollIntoView(arg?: unknown) {
    state.scrollCalls += 1;
    if (typeof elementScroll === "function") return elementScroll.call(this, arg);
  };
  win.scrollTo = (...args: unknown[]) => {
    if (scrollArgsAreNonZero(args)) state.scrollCalls += 1;
    return scrollTo(...args);
  };
  win.scrollBy = (...args: unknown[]) => {
    if (scrollArgsAreNonZero(args)) state.scrollCalls += 1;
    return scrollBy(...args);
  };

  return {
    state,
    restore: () => {
      win.HTMLElement.prototype.focus = htmlFocus;
      if (win.SVGElement && typeof svgFocus === "function") {
        win.SVGElement.prototype.focus = svgFocus;
      }
      win.Element.prototype.scrollIntoView = elementScroll;
      win.scrollTo = scrollTo;
      win.scrollBy = scrollBy;
    },
  };
}

function scrollArgsAreNonZero(args: unknown[]): boolean {
  if (args.length === 0) return false;
  const [first, second] = args;
  if (typeof first === "object" && first !== null) {
    const options = first as { top?: number; left?: number };
    return (options.top ?? 0) !== 0 || (options.left ?? 0) !== 0;
  }
  return Number(first ?? 0) !== 0 || Number(second ?? 0) !== 0;
}

export const PAGE_LOAD_GUARD_INIT_SCRIPT = `(() => {
  const state = { user: false, focus: 0, scroll: 0 };
  window.__mimicGr008 = state;
  const mark = () => { state.user = true; };
  window.addEventListener("pointerdown", mark, true);
  window.addEventListener("keydown", mark, true);
  const hookFocus = (proto) => {
    if (!proto || typeof proto.focus !== "function") return;
    const original = proto.focus;
    proto.focus = function (options) {
      if (!state.user && !(options && options.preventScroll === true)) state.focus += 1;
      return original.apply(this, arguments);
    };
  };
  hookFocus(HTMLElement.prototype);
  if (typeof SVGElement !== "undefined") hookFocus(SVGElement.prototype);
  const originalScrollIntoView = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function () {
    if (!state.user) state.scroll += 1;
    return originalScrollIntoView.apply(this, arguments);
  };
  const originalScrollTo = window.scrollTo.bind(window);
  const originalScrollBy = window.scrollBy.bind(window);
  const nonzero = (args) => {
    if (!args.length) return false;
    const first = args[0];
    if (first && typeof first === "object") return (first.top || 0) !== 0 || (first.left || 0) !== 0;
    return Number(first || 0) !== 0 || Number(args[1] || 0) !== 0;
  };
  window.scrollTo = function () {
    if (!state.user && nonzero(arguments)) state.scroll += 1;
    return originalScrollTo.apply(window, arguments);
  };
  window.scrollBy = function () {
    if (!state.user && nonzero(arguments)) state.scroll += 1;
    return originalScrollBy.apply(window, arguments);
  };
})();`;
