import { defineConfig, devices } from "@playwright/test";

const LOCAL_PORT = process.env.LOCAL_PORT ?? "4175";
const LOCAL_URL = process.env.LOCAL_URL ?? `http://localhost:${LOCAL_PORT}`;
process.env.LOCAL_URL = LOCAL_URL;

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
    command: `pnpm build && pnpm preview --port ${LOCAL_PORT} --strictPort`,
    url: LOCAL_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
