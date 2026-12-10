import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createHarness } from "../../test/appHarness";
import type { Harness } from "../../test/appHarness";
import { sentNotifications } from "../db/schema";
import { NOON, buildServices, recordingFetch, seedWorld, vapidConfig } from "./notifications.fixtures";
import type { World } from "./notifications.fixtures";
import { createPushSender } from "./pushSender";
import { runNotifications } from "./runNotifications";
import { writePrefs } from "./settingsRepository";
import { DEFAULT_NOTIFICATION_PREFS } from "../shared";

let h: Harness;
let world: World;
beforeEach(async () => {
  h = await createHarness();
});
afterEach(async () => {
  await h.t.close();
});

describe("runNotifications retries", () => {
  it("releases the claim when no channel succeeds so a later run sends", async () => {
    world = await seedWorld(h.deps, { channels: { push: true, email: false } });
    const failing = { ...world.services, push: createPushSender(vapidConfig(), recordingFetch(() => 500).fetchImpl) };
    const first = await runNotifications(h.deps, failing, NOON);
    expect(first.sent.length).toBeGreaterThan(0);
    expect(first.sent.every((s) => s.channels.every((c) => !c.ok))).toBe(true);
    expect(await h.t.db.select().from(sentNotifications)).toHaveLength(0);
    const second = await runNotifications(h.deps, world.services, NOON);
    expect(second.sent.length).toBe(first.sent.length);
    expect(second.sent.every((s) => s.channels.some((c) => c.ok))).toBe(true);
    expect(await h.t.db.select().from(sentNotifications)).toHaveLength(second.sent.length);
  });

  it("keeps the claim when at least one channel succeeded", async () => {
    world = await seedWorld(h.deps);
    const failing = { ...world.services, push: createPushSender(vapidConfig(), recordingFetch(() => 500).fetchImpl) };
    const first = await runNotifications(h.deps, failing, NOON);
    expect(first.sent.length).toBeGreaterThan(0);
    expect((await runNotifications(h.deps, world.services, NOON)).sent).toEqual([]);
  });

  it("takes over a claim left empty by a crash only after ten minutes", async () => {
    world = await seedWorld(h.deps, { channels: { push: true, email: false } });
    await writePrefs(h.deps.db, { ...DEFAULT_NOTIFICATION_PREFS, channels: { push: true, email: false } }, NOON);
    const probe = await runNotifications(h.deps, buildServices().services, NOON);
    const key = probe.sent[0]?.key as string;
    await h.t.db.update(sentNotifications).set({ channels: [] });
    const recent = await runNotifications(h.deps, world.services, new Date(NOON.getTime() + 5 * 60_000));
    expect(recent.sent.map((s) => s.key)).not.toContain(key);
    const stale = await runNotifications(h.deps, world.services, new Date(NOON.getTime() + 11 * 60_000));
    expect(stale.sent.map((s) => s.key)).toContain(key);
  });
});
