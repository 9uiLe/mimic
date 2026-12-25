import { defineConfig } from "@playwright/test";

const chromiumPath = process.env.CHROMIUM_PATH;

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: "http://127.0.0.1:4321/mimic/",
    launchOptions: chromiumPath ? { executablePath: chromiumPath } : undefined,
  },
  webServer: {
    command: "bunx astro preview --root site --host 127.0.0.1 --port 4321",
    url: "http://127.0.0.1:4321/mimic/",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
