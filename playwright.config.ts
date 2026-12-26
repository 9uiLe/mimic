import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

function resolveChromiumPath(): string | undefined {
  const fromEnv = process.env.CHROMIUM_PATH || process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  if (fromEnv) return fromEnv;

  for (const candidate of [
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/local/bin/google-chrome",
  ]) {
    if (existsSync(candidate)) return candidate;
  }

  return undefined;
}

const chromiumPath = resolveChromiumPath();

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  fullyParallel: true,
  workers: "100%",
  reporter: "list",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: "http://127.0.0.1:4321/mimic/",
    launchOptions: {
      ...(chromiumPath ? { executablePath: chromiumPath } : {}),
      args: [
        "--disable-dev-shm-usage",
        "--disable-extensions",
        "--disable-background-networking",
        "--disable-sync",
        "--mute-audio",
        "--no-first-run",
        "--no-sandbox",
      ],
    },
  },
  webServer: {
    command: "bun tools/preview-static.ts",
    url: "http://127.0.0.1:4321/mimic/",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
