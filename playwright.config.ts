import { defineConfig, devices } from "@playwright/test";

const url = "http://127.0.0.1:4173";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: url, trace: "on-first-retry" },
  projects: [
    { name: "laptop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
    { name: "phone-safari", use: { ...devices["iPhone 13"] } },
  ],
  webServer: {
    command: process.env.CI ? "node tests/e2e/server.mjs" : "npm run build && node tests/e2e/server.mjs",
    url,
    reuseExistingServer: false,
  },
});
