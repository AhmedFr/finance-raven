import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createHarness } from "../../test/appHarness";
import type { Harness } from "../../test/appHarness";
import { TEST_ORIGIN, testConfig, testDeps } from "../../test/testConfig";
import { createApp } from "../app";
import { NOON, buildServices, deviceKeys, seedWorld } from "../notifications/notifications.fixtures";
import type { World } from "../notifications/notifications.fixtures";
import { NOTIFICATIONS_API_PATHS, TEST_HOOK_PATHS } from "../shared";

let h: Harness;
let world: World;
let hooked: ReturnType<typeof createApp>;
let plain: ReturnType<typeof createApp>;

beforeAll(async () => {
  h = await createHarness();
  const built = buildServices();
  const base = testDeps(h.t.db, { notifications: built.services, now: () => NOON });
  world = { ...(await seedWorld(base)), ...built };
  hooked = createApp({ ...base, config: testConfig({ testHooks: true }) }, { log: () => {} });
  plain = createApp({ ...base, config: testConfig({ testHooks: false }) }, { log: () => {} });
});
afterAll(async () => {
  await h.t.close();
});

const json = () => ({ cookie: world.cookie, "content-type": "application/json", origin: TEST_ORIGIN });

describe("test hooks", () => {
  it("are absent when testHooks is false", async () => {
    const run = await plain.request(TEST_HOOK_PATHS.run, { method: "POST", headers: json(), body: JSON.stringify({ at: NOON.toISOString() }) });
    expect(run.status).toBe(404);
    expect((await plain.request(TEST_HOOK_PATHS.pushSinkEndpoint("a"), { method: "POST", body: "x" })).status).toBe(404);
    expect((await plain.request(TEST_HOOK_PATHS.pushSink)).status).toBe(404);
  });

  it("run endpoint needs a session and a valid body", async () => {
    const body = JSON.stringify({ at: NOON.toISOString() });
    expect((await hooked.request(TEST_HOOK_PATHS.run, { method: "POST", headers: { "content-type": "application/json", origin: TEST_ORIGIN }, body })).status).toBe(401);
    expect((await hooked.request(TEST_HOOK_PATHS.run, { method: "POST", headers: json(), body: JSON.stringify({ at: "nope" }) })).status).toBe(400);
  });

  it("runs notifications at the given instant and is idempotent", async () => {
    const run = () => hooked.request(TEST_HOOK_PATHS.run, { method: "POST", headers: json(), body: JSON.stringify({ at: NOON.toISOString() }) });
    const first = await (await run()).json();
    expect(first.skipped).toBe("none");
    expect(first.sent.map((s: { kind: string }) => s.kind)).toContain("statement_missing");
    expect((await (await run()).json()).sent).toEqual([]);
  });

  it("clears sent notifications only with a session, so the next run sends again", async () => {
    const run = () => hooked.request(TEST_HOOK_PATHS.run, { method: "POST", headers: json(), body: JSON.stringify({ at: NOON.toISOString() }) });
    await run();
    expect((await hooked.request(TEST_HOOK_PATHS.sent, { method: "DELETE", headers: { origin: TEST_ORIGIN } })).status).toBe(401);
    expect((await plain.request(TEST_HOOK_PATHS.sent, { method: "DELETE", headers: { cookie: world.cookie, origin: TEST_ORIGIN } })).status).toBe(404);
    expect((await hooked.request(TEST_HOOK_PATHS.sent, { method: "DELETE", headers: { cookie: world.cookie, origin: TEST_ORIGIN } })).status).toBe(204);
    expect((await (await run()).json()).sent.length).toBeGreaterThan(0);
  });

  it("accepts an http subscription endpoint only with test hooks", async () => {
    const body = JSON.stringify({ endpoint: "http://127.0.0.1:8080/__test/push-sink/x", keys: deviceKeys(), label: "e2e" });
    expect((await hooked.request(NOTIFICATIONS_API_PATHS.subscriptions, { method: "POST", headers: json(), body })).status).toBe(200);
    expect((await plain.request(NOTIFICATIONS_API_PATHS.subscriptions, { method: "POST", headers: json(), body })).status).toBe(400);
  });

  it("push sink stores, lists and clears records without a session", async () => {
    const post = await hooked.request(TEST_HOOK_PATHS.pushSinkEndpoint("dev-1"), {
      method: "POST",
      headers: { "content-encoding": "aes128gcm", ttl: "86400" },
      body: new Uint8Array([1, 2, 3]),
    });
    expect(post.status).toBe(201);
    const list = await (await hooked.request(TEST_HOOK_PATHS.pushSink)).json();
    expect(list.records).toHaveLength(1);
    expect(list.records[0]).toMatchObject({ id: "dev-1", bodyBase64: "AQID" });
    expect(list.records[0].headers["content-encoding"]).toBe("aes128gcm");
    expect((await hooked.request(TEST_HOOK_PATHS.pushSink, { method: "DELETE" })).status).toBe(204);
    expect((await (await hooked.request(TEST_HOOK_PATHS.pushSink)).json()).records).toEqual([]);
  });

  it("push sink never returns the authorization header and bounds the body", async () => {
    await hooked.request(TEST_HOOK_PATHS.pushSink, { method: "DELETE" });
    await hooked.request(TEST_HOOK_PATHS.pushSinkEndpoint("auth"), {
      method: "POST",
      headers: { authorization: "vapid t=secret", "content-encoding": "aes128gcm", ttl: "60" },
      body: "x",
    });
    const list = await (await hooked.request(TEST_HOOK_PATHS.pushSink)).json();
    expect(list.records[0].headers.authorization).toBeUndefined();
    expect(list.records[0].headers.ttl).toBe("60");
    const big = await hooked.request(TEST_HOOK_PATHS.pushSinkEndpoint("big"), { method: "POST", body: new Uint8Array(64 * 1024 + 1) });
    expect(big.status).toBe(413);
    const ok = await hooked.request(TEST_HOOK_PATHS.pushSinkEndpoint("fits"), { method: "POST", body: new Uint8Array(64 * 1024) });
    expect(ok.status).toBe(201);
  });

  it("push sink keeps only the last 100 records", async () => {
    for (let i = 0; i < 105; i += 1) {
      await hooked.request(TEST_HOOK_PATHS.pushSinkEndpoint(`d${i}`), { method: "POST", body: "x" });
    }
    const list = await (await hooked.request(TEST_HOOK_PATHS.pushSink)).json();
    expect(list.records).toHaveLength(100);
    expect(list.records[0].id).toBe("d5");
  });
});
