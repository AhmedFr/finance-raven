import type { Hono } from "hono";
import { createApp } from "../src/app";
import type { AppDeps, AppEnv } from "../src/app.types";
import { createTestDb } from "./testDb";
import type { TestDb } from "./testDb";
import { testConfig, testDeps } from "./testConfig";
import type { AppConfig } from "../src/app.types";

export interface Harness {
  t: TestDb;
  deps: AppDeps;
  app: Hono<AppEnv>;
}

export async function createHarness(config: Partial<AppConfig> = {}): Promise<Harness> {
  const t = await createTestDb();
  const deps = testDeps(t.db, { config: testConfig(config) });
  const app = createApp(deps, { log: () => {} });
  return { t, deps, app };
}
