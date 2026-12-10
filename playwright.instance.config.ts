import { defineConfig, devices } from "@playwright/test";

const LOCAL_URL = process.env.LOCAL_URL ?? "http://localhost:4175";

export default defineConfig({
  testDir: "e2e-instance",
  fullyParallel: false,
  workers: 1,
  reporter: process.env.CI ? "github" : "list",
  timeout: 60_000,
  use: {
    baseURL: process.env.INSTANCE_URL ?? "http://localhost:8080",
    trace: "on-first-retry",
  },
  projects: [{ name: "instance", use: { ...devices["iPhone 13"], browserName: "chromium" } }],
  webServer: {
    command: "pnpm build && pnpm preview --port 4175 --strictPort",
    url: LOCAL_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
