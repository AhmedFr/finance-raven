import type { AppConfig, AppDeps } from "../src/app.types";
import type { Db } from "../src/db/client";
import { SOURCE_MIGRATIONS_DIR } from "../src/db/migrationsDir";

export const TEST_ORIGIN = "http://localhost:8080";

export function testConfig(overrides: Partial<AppConfig> = {}): AppConfig {
  return {
    port: 8080,
    databaseUrl: "postgres://unused",
    publicUrl: new URL(TEST_ORIGIN),
    origin: TEST_ORIGIN,
    rpId: "localhost",
    rpName: "finance-raven",
    cookieSecure: false,
    sessionTtlDays: 30,
    setupToken: null,
    trustProxy: false,
    webDist: null,
    migrationsDir: SOURCE_MIGRATIONS_DIR,
    version: "0.0.0-test",
    ecbSync: false,
    ecbBaseUrl: "http://ecb.invalid/stats/eurofxref",
    testHooks: false,
    notifications: { enabled: false, intervalMinutes: 15 },
    vapid: null,
    smtp: null,
    ...overrides,
  };
}

export function testDeps(db: Db, overrides: Partial<AppDeps> = {}): AppDeps {
  return { db, config: testConfig(), now: () => new Date(), ...overrides };
}
