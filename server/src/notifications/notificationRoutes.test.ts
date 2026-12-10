import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createHarness } from "../../test/appHarness";
import type { Harness } from "../../test/appHarness";
import { TEST_ORIGIN, testConfig, testDeps } from "../../test/testConfig";
import { createApp } from "../app";
import { sentNotifications } from "../db/schema";
import { NOTIFICATIONS_API_PATHS } from "../shared";
import { DEFAULT_NOTIFICATION_PREFS } from "../shared";
import { NOON, buildServices, deviceKeys, seedWorld, vapidConfig } from "./notifications.fixtures";
import type { World } from "./notifications.fixtures";

let h: Harness;
let world: World;
let app: ReturnType<typeof createApp>;
const vapid = vapidConfig();

beforeAll(async () => {
  h = await createHarness();
  const built = buildServices();
  const deps = testDeps(h.t.db, {
    config: testConfig({ vapid, smtp: { host: "mailpit", port: 1025, secure: false, user: null, pass: null, from: "f <n@example.test>" } }),
    notifications: built.services,
    now: () => NOON,
  });
  world = { ...(await seedWorld(deps, { channels: { push: false, email: false } })), ...built };
  app = createApp(deps, { log: () => {} });
});
afterAll(async () => {
  await h.t.close();
});

const headers = () => ({ cookie: world.cookie, "content-type": "application/json", origin: TEST_ORIGIN });
const call = (method: string, path: string, body?: unknown) =>
  app.request(path, { method, headers: headers(), body: body === undefined ? undefined : JSON.stringify(body) });

describe("notification routes", () => {
  it("require a session", async () => {
    for (const path of [NOTIFICATIONS_API_PATHS.settings, NOTIFICATIONS_API_PATHS.subscriptions, NOTIFICATIONS_API_PATHS.history]) {
      expect((await app.request(path)).status).toBe(401);
    }
    expect((await app.request(NOTIFICATIONS_API_PATHS.test, { method: "POST", headers: { origin: TEST_ORIGIN } })).status).toBe(401);
  });

  it("returns prefs and server capabilities", async () => {
    const res = await call("GET", NOTIFICATIONS_API_PATHS.settings);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.prefs.leadDays).toBe(DEFAULT_NOTIFICATION_PREFS.leadDays);
    expect(body.server).toEqual({
      pushAvailable: true,
      vapidPublicKey: vapid.publicKey,
      emailAvailable: true,
      ownerEmail: world.ownerEmail,
    });
  });

  it("saves prefs and rejects invalid ones", async () => {
    const prefs = { ...DEFAULT_NOTIFICATION_PREFS, leadDays: 14, channels: { push: true, email: false } };
    const saved = await call("PUT", NOTIFICATIONS_API_PATHS.settings, prefs);
    expect(saved.status).toBe(200);
    expect((await saved.json()).prefs.leadDays).toBe(14);
    expect((await (await call("GET", NOTIFICATIONS_API_PATHS.settings)).json()).prefs.channels.push).toBe(true);
    expect((await call("PUT", NOTIFICATIONS_API_PATHS.settings, { ...prefs, leadDays: -1 })).status).toBe(400);
    expect((await call("PUT", NOTIFICATIONS_API_PATHS.settings, { nope: true })).status).toBe(400);
  });

  it("subscribes by upsert, lists and removes a subscription", async () => {
    const endpoint = "https://push.example.test/send/one";
    const body = { endpoint, keys: deviceKeys(), label: "Pixel" };
    const first = await (await call("POST", NOTIFICATIONS_API_PATHS.subscriptions, body)).json();
    const second = await (await call("POST", NOTIFICATIONS_API_PATHS.subscriptions, { ...body, label: "Pixel 2" })).json();
    expect(second.id).toBe(first.id);
    const list = await (await call("GET", NOTIFICATIONS_API_PATHS.subscriptions)).json();
    expect(list.subscriptions).toContainEqual(expect.objectContaining({ id: first.id, label: "Pixel 2", endpointHost: "push.example.test" }));
    expect(JSON.stringify(list)).not.toContain("p256dh");
    const removed = await call("POST", NOTIFICATIONS_API_PATHS.subscriptionsRemove, { endpoint });
    expect(removed.status).toBe(204);
    const after = await (await call("GET", NOTIFICATIONS_API_PATHS.subscriptions)).json();
    expect(after.subscriptions.some((s: { id: string }) => s.id === first.id)).toBe(false);
  });

  it("refuses non https endpoints and malformed bodies when test hooks are off", async () => {
    const keys = deviceKeys();
    const insecure = await call("POST", NOTIFICATIONS_API_PATHS.subscriptions, { endpoint: "http://push.example.test/x", keys, label: "x" });
    expect(insecure.status).toBe(400);
    expect((await call("POST", NOTIFICATIONS_API_PATHS.subscriptions, { endpoint: "https://a.example.test/x" })).status).toBe(400);
  });

  it("refuses private, loopback and link-local push endpoints", async () => {
    const keys = deviceKeys();
    for (const endpoint of ["https://127.0.0.1/x", "https://169.254.169.254/x", "https://10.0.0.1/x", "https://[::1]/x", "https://localhost/x"]) {
      expect((await call("POST", NOTIFICATIONS_API_PATHS.subscriptions, { endpoint, keys, label: "x" })).status, endpoint).toBe(400);
    }
  });

  it("rejects an unknown time zone", async () => {
    const prefs = { ...DEFAULT_NOTIFICATION_PREFS, timeZone: "Foo/Bar" };
    expect((await call("PUT", NOTIFICATIONS_API_PATHS.settings, prefs)).status).toBe(400);
    expect((await call("PUT", NOTIFICATIONS_API_PATHS.settings, { ...prefs, timeZone: "Europe/Paris" })).status).toBe(200);
  });

  it("sends a test to every enabled channel, ignoring quiet hours, without storing it", async () => {
    await call("PUT", NOTIFICATIONS_API_PATHS.settings, {
      ...DEFAULT_NOTIFICATION_PREFS,
      channels: { push: true, email: true },
      quietHours: { start: "00:00", end: "23:59" },
    });
    const res = await call("POST", NOTIFICATIONS_API_PATHS.test);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.results.map((r: { channel: string }) => r.channel)).toEqual(["push", "email"]);
    expect(body.results.every((r: { ok: boolean }) => r.ok)).toBe(true);
    expect(world.mail.sent.at(-1)?.subject).toBe("Notification de test");
    expect(await h.t.db.select().from(sentNotifications)).toHaveLength(0);
  });

  it("lists the history newest first, capped at 20", async () => {
    const rows = Array.from({ length: 22 }, (_, i) => ({
      key: `k${String(i).padStart(2, "0")}`,
      kind: "deadline",
      title: `T${i}`,
      sentAt: new Date(Date.UTC(2026, 11, 1, 0, i)),
      channels: [{ channel: "push" as const, ok: true, detail: "1/1" }],
    }));
    await h.t.db.insert(sentNotifications).values(rows);
    const body = await (await call("GET", NOTIFICATIONS_API_PATHS.history)).json();
    expect(body.items).toHaveLength(20);
    expect(body.items[0].key).toBe("k21");
    expect(body.items[0].sentAt).toBe("2026-12-01T00:21:00.000Z");
  });
});
