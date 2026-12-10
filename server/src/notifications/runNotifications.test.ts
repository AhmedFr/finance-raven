import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createHarness } from "../../test/appHarness";
import type { Harness } from "../../test/appHarness";
import { testDeps } from "../../test/testConfig";
import { pushSubscriptions, sentNotifications } from "../db/schema";
import { NIGHT, NOON, buildServices, recordingFetch, seedWorld } from "./notifications.fixtures";
import type { World } from "./notifications.fixtures";
import { createPushSender } from "./pushSender";
import { runNotifications } from "./runNotifications";
import { vapidConfig } from "./notifications.fixtures";

let h: Harness;
let world: World;
beforeEach(async () => {
  h = await createHarness();
});
afterEach(async () => {
  await h.t.close();
});

describe("runNotifications", () => {
  it("sends a missing statement alert once to push and mail, and stores the claim", async () => {
    world = await seedWorld(h.deps);
    const first = await runNotifications(h.deps, world.services, NOON);
    expect(first.skipped).toBe("none");
    const kinds = first.sent.map((s) => s.kind);
    expect(kinds).toContain("statement_missing");
    expect(first.sent.find((s) => s.kind === "statement_missing")?.key).toBe("statement_missing:acc-1:2026-11");
    expect(world.fetcher.calls).toHaveLength(first.sent.length);
    expect(world.mail.sent).toHaveLength(1);
    expect(world.mail.sent[0]?.to).toBe(world.ownerEmail);
    const rows = await h.t.db.select().from(sentNotifications);
    expect(rows).toHaveLength(first.sent.length);
    expect(rows[0]?.channels.map((c) => c.channel).sort()).toEqual(["email", "push"]);
  });

  it("is idempotent across two runs and across a new deps instance", async () => {
    world = await seedWorld(h.deps);
    const first = await runNotifications(h.deps, world.services, NOON);
    const pushCalls = world.fetcher.calls.length;
    expect(first.sent.length).toBeGreaterThan(0);
    const again = await runNotifications(h.deps, world.services, NOON);
    expect(again.sent).toEqual([]);
    const restarted = buildServices();
    const deps = testDeps(h.t.db, { now: () => NOON });
    const third = await runNotifications(deps, restarted.services, new Date("2026-12-15T12:00:00Z"));
    expect(third.sent).toEqual([]);
    expect(world.fetcher.calls).toHaveLength(pushCalls);
    expect(restarted.fetcher.calls).toHaveLength(0);
    expect(restarted.mail.sent).toHaveLength(0);
    expect(world.mail.sent).toHaveLength(1);
  });

  it("lets only one of two concurrent runs send", async () => {
    world = await seedWorld(h.deps);
    const other = buildServices();
    const [a, b] = await Promise.all([
      runNotifications(h.deps, world.services, NOON),
      runNotifications(h.deps, other.services, NOON),
    ]);
    const keys = [...a.sent, ...b.sent].map((s) => s.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(world.mail.sent.length + other.mail.sent.length).toBe(1);
  });

  it("skips during quiet hours without claiming anything", async () => {
    world = await seedWorld(h.deps);
    const result = await runNotifications(h.deps, world.services, NIGHT);
    expect(result).toEqual({ skipped: "quiet_hours", sent: [] });
    expect(await h.t.db.select().from(sentNotifications)).toHaveLength(0);
    const later = await runNotifications(h.deps, world.services, NOON);
    expect(later.sent.length).toBeGreaterThan(0);
  });

  it("skips when every channel is disabled", async () => {
    world = await seedWorld(h.deps, { channels: { push: false, email: false } });
    expect(await runNotifications(h.deps, world.services, NOON)).toEqual({ skipped: "disabled", sent: [] });
    expect(world.fetcher.calls).toHaveLength(0);
  });

  it("skips quietly without a user or without state", async () => {
    const empty = buildServices();
    expect((await runNotifications(h.deps, empty.services, NOON)).sent).toEqual([]);
  });

  it("removes a subscription answering 410 and counts failures for other errors", async () => {
    world = await seedWorld(h.deps);
    const gone = recordingFetch(() => 410);
    const services = { ...world.services, push: createPushSender(vapidConfig(), gone.fetchImpl) };
    await runNotifications(h.deps, services, NOON);
    expect(await h.t.db.select().from(pushSubscriptions)).toHaveLength(0);
  });

  it("increments failure_count on a server error and keeps the subscription", async () => {
    world = await seedWorld(h.deps);
    const failing = recordingFetch(() => 500);
    const services = { ...world.services, push: createPushSender(vapidConfig(), failing.fetchImpl) };
    await runNotifications(h.deps, services, NOON);
    const [row] = await h.t.db.select().from(pushSubscriptions);
    expect(row?.failureCount).toBeGreaterThan(0);
  });
});
