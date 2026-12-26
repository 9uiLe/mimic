import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Window } from "happy-dom";
import { bindHeaderMenu } from "../site/src/lib/header-menu";
import {
  bindThemePreference,
  bootColorMode,
  COLOR_MODE_STORAGE_KEY,
  THEME_BOOT_SCRIPT,
} from "../site/src/lib/theme-preference";
import { ROOT } from "../tools/paths";

type Assigned = Record<string, unknown>;

function assignGlobal(name: string, value: unknown): void {
  (globalThis as Assigned)[name] = value;
}

function installDom(options?: { dark?: boolean; mobile?: boolean }): Window {
  const window = new Window({ url: "https://example.test/mimic/" });
  assignGlobal("window", window);
  assignGlobal("document", window.document);
  assignGlobal("navigator", window.navigator);
  assignGlobal("HTMLElement", window.HTMLElement);
  assignGlobal("Element", window.Element);
  assignGlobal("KeyboardEvent", window.KeyboardEvent);
  assignGlobal("MouseEvent", window.MouseEvent);
  assignGlobal("localStorage", window.localStorage);
  const matchMedia = (query: string) => {
    const matches = query.includes("prefers-color-scheme: dark")
      ? Boolean(options?.dark)
      : query.includes("max-width: 640px")
        ? Boolean(options?.mobile)
        : false;
    return {
      matches,
      media: query,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
      dispatchEvent() {
        return false;
      },
      onchange: null,
    };
  };
  assignGlobal("matchMedia", matchMedia);
  Object.defineProperty(window, "matchMedia", { configurable: true, value: matchMedia });
  return window;
}

describe("runtime adapters stay out of page templates", () => {
  test("BaseLayout and index do not inline storage, media, or listeners", async () => {
    const layout = await readFile(join(ROOT, "site/src/layouts/BaseLayout.astro"), "utf8");
    const index = await readFile(join(ROOT, "site/src/pages/index.astro"), "utf8");
    for (const source of [layout, index]) {
      expect(source).not.toMatch(/localStorage/);
      expect(source).not.toMatch(/addEventListener/);
      expect(source).not.toMatch(/matchMedia/);
      expect(source).not.toMatch(/Escape/);
    }
    expect(layout).toContain("theme-preference");
    expect(layout).toContain("header-menu");
    expect(index).not.toContain("HubFilter");
    expect(index).not.toContain("すべて");
  });
});

describe("theme preference adapter", () => {
  let window: Window;

  beforeEach(() => {
    window = installDom({ dark: false });
    window.localStorage.clear();
    window.document.body.innerHTML = `
      <button data-theme-toggle aria-pressed="false" aria-label="ダークモードに切り替え"></button>
    `;
  });

  afterEach(() => {
    window.close();
  });

  test("boots from storage and binds the toggle", () => {
    window.localStorage.setItem(COLOR_MODE_STORAGE_KEY, "dark");
    expect(bootColorMode()).toBe("dark");
    expect(window.document.documentElement.getAttribute("data-color-mode")).toBe("dark");
    expect(window.document.documentElement.classList.contains("js")).toBe(true);

    bindThemePreference();
    const button = window.document.querySelector("[data-theme-toggle]");
    expect(button?.getAttribute("aria-pressed")).toBe("true");
    expect(button?.getAttribute("aria-label")).toBe("ライトモードに切り替え");

    button?.dispatchEvent(new window.Event("click", { bubbles: true }));
    expect(window.document.documentElement.getAttribute("data-color-mode")).toBe("light");
    expect(window.localStorage.getItem(COLOR_MODE_STORAGE_KEY)).toBe("light");
    expect(button?.getAttribute("aria-pressed")).toBe("false");
  });

  test("FOUC boot script stays self-contained", () => {
    expect(THEME_BOOT_SCRIPT).toContain("localStorage");
    expect(THEME_BOOT_SCRIPT).toContain(COLOR_MODE_STORAGE_KEY);
  });
});

describe("header menu adapter", () => {
  let window: Window;

  beforeEach(() => {
    window = installDom({ mobile: true });
    window.document.body.innerHTML = `
      <header class="site-header">
        <button data-nav-toggle aria-expanded="false" aria-controls="primary-nav"></button>
        <nav id="primary-nav">
          <a href="/mimic/">学習ハブ</a>
          <a href="/mimic/glossary/">用語集</a>
        </nav>
      </header>
    `;
  });

  afterEach(() => {
    window.close();
  });

  test("opens, focuses the first nav link, and restores the toggle on close", () => {
    bindHeaderMenu();
    const toggle = window.document.querySelector("[data-nav-toggle]");
    const header = window.document.querySelector(".site-header");
    const firstLink = window.document.querySelector("#primary-nav a");
    if (!(toggle instanceof window.HTMLElement)) throw new Error("missing nav toggle");
    if (!(firstLink instanceof window.HTMLElement)) throw new Error("missing nav link");
    toggle.dispatchEvent(new window.Event("click", { bubbles: true }));
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(header?.classList.contains("nav-open")).toBe(true);
    expect(window.document.activeElement === firstLink).toBe(true);
    expect(firstLink.textContent).toBe("学習ハブ");

    window.document.dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(header?.classList.contains("nav-open")).toBe(false);
    expect(window.document.activeElement === toggle).toBe(true);

    toggle.dispatchEvent(new window.Event("click", { bubbles: true }));
    expect(window.document.activeElement === firstLink).toBe(true);
    toggle.dispatchEvent(new window.Event("click", { bubbles: true }));
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(window.document.activeElement === toggle).toBe(true);
  });
});
