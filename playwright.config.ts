import { defineConfig, devices } from "@playwright/test";

const PORT = process.env.E2E_PORT ?? "4173";
const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: BASE_URL, trace: "on-first-retry" },
  projects: [
    {
      name: "mobile",
      use: { ...devices["iPhone 13"], browserName: "chromium" },
      testIgnore: [/layout\.spec\.ts/, /navigation\.desktop\.spec\.ts/, /sidebar\.captures\.spec\.ts/, /onboarding\.desktop\.spec\.ts/, /onboarding\.captures\.spec\.ts/],
    },
    { name: "mobile-webkit", use: { ...devices["iPhone 13"] }, testMatch: /layout\.spec\.ts/ },
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } },
      testMatch: [/navigation\.desktop\.spec\.ts/, /sidebar\.captures\.spec\.ts/, /onboarding\.desktop\.spec\.ts/, /onboarding\.captures\.spec\.ts/],
    },
  ],
  webServer: {
    command: `pnpm build && pnpm preview --port ${PORT} --strictPort`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
