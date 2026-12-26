import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { Window } from "happy-dom";
import { act, type ComponentType, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { discoverContent } from "../tools/discover";
import { CONTENT } from "../tools/paths";
import { intentionalMarkError } from "./demo-intentional";

type DemoModule = { default: ComponentType };

const windowRef = { current: null as Window | null };

function assignGlobal(name: string, value: unknown): void {
  (globalThis as Record<string, unknown>)[name] = value;
}

function installDom(): Window {
  const window = new Window({ url: "https://example.test/mimic/" });
  assignGlobal("window", window);
  assignGlobal("document", window.document);
  assignGlobal("navigator", window.navigator);
  assignGlobal("HTMLElement", window.HTMLElement);
  assignGlobal("HTMLButtonElement", window.HTMLButtonElement);
  assignGlobal("HTMLInputElement", window.HTMLInputElement);
  assignGlobal("MouseEvent", window.MouseEvent);
  assignGlobal("KeyboardEvent", window.KeyboardEvent);
  assignGlobal("Event", window.Event);
  assignGlobal("Node", window.Node);
  assignGlobal("MutationObserver", window.MutationObserver);
  assignGlobal("getComputedStyle", window.getComputedStyle.bind(window));
  assignGlobal("requestAnimationFrame", (callback: FrameRequestCallback) =>
    window.setTimeout(() => callback(Date.now()), 0),
  );
  assignGlobal("cancelAnimationFrame", (id: number) => {
    window.clearTimeout(id as unknown as Parameters<Window["clearTimeout"]>[0]);
  });
  assignGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  windowRef.current = window;
  return window;
}

function fingerprint(root: HTMLElement): string {
  const fields = [...root.querySelectorAll("input, button, [role='tab']")]
    .map((element) => {
      if ("checked" in element && "type" in element) {
        const input = element as HTMLInputElement;
        return `${input.type}:${input.checked}:${input.value}`;
      }
      return `${element.getAttribute("aria-selected") ?? ""}:${element.textContent ?? ""}`;
    })
    .join("|");
  return `${root.getAttribute("data-demo-state") ?? ""}|${fields}|${root.innerHTML}`;
}

function controlKey(control: HTMLElement, index: number): string {
  const label = control.closest("label")?.textContent?.trim() ?? control.textContent?.trim() ?? "";
  return `${control.tagName}:${control.getAttribute("role") ?? ""}:${label}:${index}`;
}

function currentControls(node: HTMLElement): HTMLElement[] {
  return [...node.querySelectorAll<HTMLElement>("button, [role='tab'], input[type='checkbox']")];
}

async function click(element: HTMLElement): Promise<void> {
  await act(async () => {
    element.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
  });
}

async function pressEscape(): Promise<void> {
  await act(async () => {
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
    );
  });
}

async function renderDemo(Demo: ComponentType): Promise<{
  host: HTMLElement;
  root: Root;
  demo: HTMLElement;
}> {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  await act(async () => {
    root.render(createElement(Demo));
  });
  const demo = host.querySelector<HTMLElement>("[data-demo-id]");
  if (!demo) throw new Error("Demo must render data-demo-id");
  return { host, root, demo };
}

async function unmount(root: Root, host: HTMLElement): Promise<void> {
  await act(async () => {
    root.unmount();
  });
  host.remove();
}

async function assertTablistsChangeOutput(demoId: string, node: HTMLElement): Promise<void> {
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
      prints.push(fingerprint(node));
    }
    expect(new Set(prints).size, `${demoId} stub tabs must change rendered output`).toBe(
      tabs.length,
    );
  }
}

function assertIntentionalMarks(demoId: string, node: HTMLElement): void {
  for (const element of node.querySelectorAll<HTMLElement>("[data-demo-intentional]")) {
    const error = intentionalMarkError(
      demoId,
      element.getAttribute("data-demo-intentional"),
      element.getAttribute("role"),
    );
    expect(error).toBe(null);
  }
}

async function assertLiveControls(demoId: string, node: HTMLElement): Promise<void> {
  const seen = new Set<string>();
  while (true) {
    const controls = currentControls(node);
    const nextIndex = controls.findIndex((control, index) => {
      if (seen.has(controlKey(control, index))) return false;
      if (control.getAttribute("data-demo-intentional") === "preview") return false;
      if (
        control.getAttribute("role") === "tab" &&
        control.getAttribute("aria-selected") === "true"
      ) {
        return false;
      }
      return true;
    });
    if (nextIndex < 0) {
      for (const [index, control] of controls.entries()) {
        seen.add(controlKey(control, index));
      }
      break;
    }
    const control = controls[nextIndex];
    if (!control) break;
    seen.add(controlKey(control, nextIndex));
    const before = fingerprint(node);
    await click(control);
    const after = fingerprint(node);
    const label =
      control.closest("label")?.textContent?.trim() ??
      control.textContent?.trim() ??
      control.tagName;
    expect(after, `${demoId} control "${label}" is a dead control`).not.toBe(before);
  }
}

async function assertDialogContract(demoId: string, node: HTMLElement): Promise<void> {
  const namedAfter = [...node.querySelectorAll<HTMLElement>("[role='tab']")].find((tab) =>
    /After/.test(tab.textContent ?? ""),
  );
  if (namedAfter) await click(namedAfter);

  const buttons = [...node.querySelectorAll<HTMLButtonElement>("button")].filter(
    (button) => button.getAttribute("role") !== "tab",
  );
  for (const button of buttons) {
    if (!node.contains(button)) continue;
    await click(button);
    const dialog = node.querySelector<HTMLElement>("[role='dialog']");
    if (!dialog) continue;
    expect(dialog.contains(document.activeElement), `${demoId} dialog must receive focus`).toBe(
      true,
    );
    await pressEscape();
    expect(node.querySelector("[role='dialog']"), `${demoId} dialog must close on Escape`).toBe(
      null,
    );
    expect(
      document.activeElement === button || button.contains(document.activeElement ?? null),
      `${demoId} dialog must restore focus after Escape`,
    ).toBe(true);
  }
}

describe("demo interactivity", () => {
  beforeAll(() => {
    installDom();
  });

  afterAll(() => {
    windowRef.current?.close();
  });

  test("discovered demos change output, keep live controls, and dismiss dialogs", async () => {
    const content = await discoverContent();
    expect(content.demos.length).toBeGreaterThan(0);

    const loaded = await Promise.all(
      content.demos.map(async (demo) => ({
        demo,
        module: (await import(
          pathToFileURL(join(CONTENT, "themes", demo.slug, demo.file)).href
        )) as DemoModule,
      })),
    );

    for (const { demo, module } of loaded) {
      const Demo = module.default;
      expect(Demo).toBeTruthy();

      const { host, root, demo: node } = await renderDemo(Demo);
      try {
        assertIntentionalMarks(demo.id, node);
        await assertTablistsChangeOutput(demo.id, node);
        await assertLiveControls(demo.id, node);
        assertIntentionalMarks(demo.id, node);
        await assertDialogContract(demo.id, node);
      } finally {
        await unmount(root, host);
      }
    }
  });
});
