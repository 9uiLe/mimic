export const COLOR_MODE_STORAGE_KEY = "mimic-color-mode";
export const THEME_TOGGLE_SELECTOR = "[data-theme-toggle]";

export type ColorMode = "light" | "dark";

export function isColorMode(value: string | null | undefined): value is ColorMode {
  return value === "light" || value === "dark";
}

export function readStoredColorMode(
  storage: Pick<Storage, "getItem"> | null = safeStorage(),
): ColorMode | null {
  if (!storage) return null;
  try {
    const value = storage.getItem(COLOR_MODE_STORAGE_KEY);
    return isColorMode(value) ? value : null;
  } catch {
    return null;
  }
}

export function persistColorMode(
  mode: ColorMode,
  storage: Pick<Storage, "setItem"> | null = safeStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(COLOR_MODE_STORAGE_KEY, mode);
  } catch {
    // Storage can be blocked; the in-memory mode still applies.
  }
}

export function systemColorMode(
  media: Pick<MediaQueryList, "matches"> | null = safeColorSchemeMedia(),
): ColorMode {
  return media?.matches ? "dark" : "light";
}

export function currentColorMode(
  root: HTMLElement = document.documentElement,
  storage: Pick<Storage, "getItem"> | null = safeStorage(),
  media: Pick<MediaQueryList, "matches"> | null = safeColorSchemeMedia(),
): ColorMode {
  const explicit = root.getAttribute("data-color-mode");
  if (isColorMode(explicit)) return explicit;
  return readStoredColorMode(storage) ?? systemColorMode(media);
}

export function themeToggleLabel(mode: ColorMode): string {
  return mode === "dark" ? "ライトモードに切り替え" : "ダークモードに切り替え";
}

export function syncThemeToggle(button: Element, mode: ColorMode): void {
  button.setAttribute("aria-pressed", mode === "dark" ? "true" : "false");
  button.setAttribute("aria-label", themeToggleLabel(mode));
}

export function applyColorMode(
  mode: ColorMode,
  options: {
    persist?: boolean;
    root?: HTMLElement;
    button?: Element | null;
    storage?: Pick<Storage, "setItem"> | null;
  } = {},
): void {
  const root = options.root ?? document.documentElement;
  root.setAttribute("data-color-mode", mode);
  if (options.persist) persistColorMode(mode, options.storage ?? safeStorage());
  const button = options.button ?? document.querySelector(THEME_TOGGLE_SELECTOR);
  if (button) syncThemeToggle(button, mode);
}

export function bootColorMode(
  root: HTMLElement = document.documentElement,
  storage: Pick<Storage, "getItem"> | null = safeStorage(),
  media: Pick<MediaQueryList, "matches"> | null = safeColorSchemeMedia(),
): ColorMode {
  root.classList.add("js");
  const mode = readStoredColorMode(storage) ?? systemColorMode(media);
  root.setAttribute("data-color-mode", mode);
  return mode;
}

export const THEME_BOOT_SCRIPT = `(function(){var r=document.documentElement;r.classList.add("js");try{var k=${JSON.stringify(COLOR_MODE_STORAGE_KEY)};var s=null;try{s=localStorage.getItem(k);}catch(e){}var m=s==="light"||s==="dark"?s:(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");r.setAttribute("data-color-mode",m);}catch(e){}})();`;

export function bindThemePreference(
  root: Document = document,
  media: MediaQueryList | null = safeColorSchemeMedia(),
): void {
  const button = root.querySelector(THEME_TOGGLE_SELECTOR);
  if (!(button instanceof HTMLElement)) return;
  if (button.dataset.themeBound === "true") return;
  button.dataset.themeBound = "true";

  const sync = () => {
    syncThemeToggle(button, currentColorMode(root.documentElement));
  };

  sync();
  button.addEventListener("click", () => {
    const next = currentColorMode(root.documentElement) === "dark" ? "light" : "dark";
    applyColorMode(next, { persist: true, root: root.documentElement, button });
  });
  media?.addEventListener("change", () => {
    if (readStoredColorMode()) return;
    applyColorMode(systemColorMode(media), {
      persist: false,
      root: root.documentElement,
      button,
    });
  });
}

function safeStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function safeColorSchemeMedia(): MediaQueryList | null {
  try {
    return window.matchMedia("(prefers-color-scheme: dark)");
  } catch {
    return null;
  }
}
