import { spawn } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { type Browser, chromium, type Page } from "playwright";

const root = join(import.meta.dir, "..");
const artifacts = "/opt/cursor/artifacts";
const compare = process.argv.includes("--compare");

async function waitForServer(url: string) {
  for (let i = 0; i < 40; i += 1) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await Bun.sleep(250);
  }
  throw new Error(`server did not start: ${url}`);
}

async function checkPage(page: Page, path: string, name: string, width: number, height: number) {
  await page.setViewportSize({ width, height });
  const response = await page.goto(`http://127.0.0.1:4173/mimic${path}`, {
    waitUntil: "networkidle",
  });
  if (!response?.ok()) {
    throw new Error(`${path} returned ${response?.status()}`);
  }
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  if (overflow) throw new Error(`${name} ${width}px has horizontal overflow`);
  const axe = await new AxeBuilder({ page }).analyze();
  const serious = axe.violations.filter(
    (item) => item.impact === "serious" || item.impact === "critical",
  );
  if (serious.length > 0) {
    throw new Error(`${name} ${width}px axe: ${serious.map((item) => item.id).join(", ")}`);
  }
  mkdirSync(artifacts, { recursive: true });
  await page.screenshot({
    path: join(artifacts, `${name}_${width}.png`),
    fullPage: true,
  });
}

async function exerciseDemo(page: Page) {
  await page.goto("http://127.0.0.1:4173/mimic/themes/01-visual-hierarchy/", {
    waitUntil: "networkidle",
  });
  const demo = page.locator("[data-demo-id='plan-card']");
  await demo.getByRole("button", { name: "After（階層あり）" }).click();
  if ((await demo.getAttribute("data-demo-state")) !== "after") {
    throw new Error("plan-card did not switch to after");
  }
  await page.goto("http://127.0.0.1:4173/mimic/themes/18-multi-platform/", {
    waitUntil: "networkidle",
  });
  await page.getByRole("button", { name: "Android 端末" }).click();
  await page.getByRole("button", { name: "After（慣習に適応）" }).click();
}

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...walk(path));
    else out.push(path);
  }
  return out;
}

function checkInternalLinks() {
  const dist = join(root, "site/dist");
  const htmlFiles = walk(dist).filter((path) => path.endsWith(".html"));
  const missing: string[] = [];
  for (const file of htmlFiles) {
    const html = readFileSync(file, "utf8");
    const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1] ?? "");
    for (const href of hrefs) {
      if (!href.startsWith("/mimic")) continue;
      const clean = href.split("#")[0]?.split("?")[0] ?? "";
      let rel = clean.slice("/mimic".length) || "/";
      if (rel.endsWith("/")) rel += "index.html";
      const target = join(dist, rel);
      try {
        statSync(target);
      } catch {
        missing.push(`${file} -> ${href}`);
      }
    }
  }
  if (missing.length > 0) {
    throw new Error(`broken internal links:\n${missing.slice(0, 20).join("\n")}`);
  }
}

async function main() {
  checkInternalLinks();
  const server = spawn("bun", ["tools/serve-pages.ts"], { cwd: root, stdio: "inherit" });
  let browser: Browser | undefined;
  try {
    await waitForServer("http://127.0.0.1:4173/mimic/");
    const executablePath = process.env.CHROMIUM_PATH;
    browser = await chromium.launch(
      executablePath ? { headless: true, executablePath } : { headless: true },
    );
    const context = await browser.newContext();
    const page = await context.newPage();
    const targets = [
      ["/", "hub"],
      ["/themes/01-visual-hierarchy/", "theme_01"],
      ["/themes/09-mobile-touch-thumb-zone/", "theme_09"],
      ["/themes/17-accessibility/", "theme_17"],
      ["/themes/18-multi-platform/", "theme_18"],
      ["/themes/37-constraint-layout-responsive/", "theme_37"],
      ["/platforms/web-desktop/", "platform_web_desktop"],
      ["/guardrails/", "guardrails"],
      ["/glossary/", "glossary"],
    ] as const;
    for (const [path, name] of targets) {
      await checkPage(page, path, name, 1280, 800);
      await checkPage(page, path, name, 390, 844);
    }
    await exerciseDemo(page);
    if (compare) {
      console.log("design:compare captured current screenshots for human review");
    }
    console.log("design:gate ok");
  } finally {
    await browser?.close();
    server.kill();
  }
}

await main();
