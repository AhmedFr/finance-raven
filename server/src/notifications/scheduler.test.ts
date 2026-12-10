import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { testConfig, testDeps } from "../../test/testConfig";
import type { Db } from "../db/client";
import { startNotificationScheduler } from "./scheduler";
import { buildServices } from "./notifications.fixtures";

const lines: string[] = [];
const log = (line: string) => void lines.push(line);
const failingDb = {
  select: () => {
    throw new Error("db down");
  },
} as unknown as Db;

beforeEach(() => {
  vi.useFakeTimers();
  lines.length = 0;
});
afterEach(() => {
  vi.useRealTimers();
});

describe("notification scheduler", () => {
  it("is a no-op when notifications are disabled", async () => {
    const deps = testDeps(failingDb, { config: testConfig({ notifications: { enabled: false, intervalMinutes: 1 } }) });
    const stop = startNotificationScheduler(deps, buildServices().services, { log });
    await vi.advanceTimersByTimeAsync(10 * 60_000);
    stop();
    expect(lines).toEqual([]);
  });

  it("runs once after the delay then at each interval, and stops", async () => {
    const deps = testDeps(failingDb, { config: testConfig({ notifications: { enabled: true, intervalMinutes: 5 } }) });
    const stop = startNotificationScheduler(deps, buildServices().services, { log, firstRunDelayMs: 1000 });
    await vi.advanceTimersByTimeAsync(999);
    expect(lines).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(2);
    expect(lines).toHaveLength(1);
    expect(JSON.parse(lines[0] ?? "{}")).toMatchObject({ level: "error", message: "notifications run failed" });
    await vi.advanceTimersByTimeAsync(5 * 60_000);
    expect(lines).toHaveLength(2);
    stop();
    await vi.advanceTimersByTimeAsync(20 * 60_000);
    expect(lines).toHaveLength(2);
  });
});
