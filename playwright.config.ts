import { defineConfig, devices } from "@playwright/test";

const PORT = 3000;
const BASE_URL = `http://localhost:${PORT}`;
const isCI = Boolean(process.env.CI);

// Visual regression is pinned to the `chromium` project only — screenshot
// diffing across three rendering engines just buys font-rendering noise, not
// real coverage, so `firefox`/`webkit` skip that spec entirely. `api.spec.ts`
// talks to the server over plain HTTP (no browser engine involved), so it
// also only needs to run once rather than once per engine.
const CHROMIUM_ONLY_SPECS = /(visual-regression|api)\.spec\.ts/;
const MOBILE_SPEC = /mobile\.spec\.ts/;

export default defineConfig({
  testDir: "./e2e/tests",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  reporter: [
    ["html", { outputFolder: "playwright-report", open: "never" }],
    ["list"],
    ...(isCI ? [["github"] as const] : []),
  ],
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  expect: {
    toHaveScreenshot: {
      // Small tolerance for anti-aliasing/sub-pixel differences between runs.
      maxDiffPixelRatio: 0.02,
      animations: "disabled",
    },
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      testIgnore: MOBILE_SPEC,
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
      testIgnore: [MOBILE_SPEC, CHROMIUM_ONLY_SPECS],
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
      testIgnore: [MOBILE_SPEC, CHROMIUM_ONLY_SPECS],
    },
    {
      name: "mobile-chrome",
      use: { ...devices["Pixel 7"] },
      testMatch: MOBILE_SPEC,
    },
    {
      name: "mobile-safari",
      use: { ...devices["iPhone 14"] },
      testMatch: MOBILE_SPEC,
    },
  ],
  webServer: {
    // Runs against a production build rather than `next dev` so tests aren't
    // affected by on-demand compilation or Fast Refresh reloads. CI builds the
    // app in a prior step, so it only needs to start the already-built server.
    command: isCI ? "npm run start" : "npm run build && npm run start",
    url: BASE_URL,
    reuseExistingServer: !isCI,
    timeout: 180_000,
  },
});
