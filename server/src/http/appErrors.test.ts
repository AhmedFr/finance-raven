import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createHarness } from "../../test/appHarness";
import type { Harness } from "../../test/appHarness";
import { loginAs } from "../../test/loginAs";
import { TEST_ORIGIN } from "../../test/testConfig";

let h: Harness;
let cookie = "";
beforeAll(async () => {
  h = await createHarness();
  cookie = (await loginAs(h.deps)).cookie;
});
afterAll(async () => {
  await h.t.close().catch(() => {});
});

describe("csrf and content type", () => {
  it("rejects a cross-origin text/plain POST with 403 forbidden_origin", async () => {
    const res = await h.app.request("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "text/plain", origin: "http://evil.test" },
      body: "{}",
    });
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "forbidden_origin" });
  });

  it("requires application/json on PUT /api/state and POST /api/state/import", async () => {
    const put = await h.app.request("/api/state", {
      method: "PUT",
      headers: { cookie, origin: TEST_ORIGIN, "content-type": "text/plain" },
      body: "{}",
    });
    expect(put.status).toBe(400);
    expect(await put.json()).toEqual({ error: "invalid_request" });
    const imported = await h.app.request("/api/state/import", {
      method: "POST",
      headers: { cookie, origin: TEST_ORIGIN },
      body: "{}",
    });
    expect(imported.status).toBe(400);
    expect(await imported.json()).toEqual({ error: "invalid_request" });
  });
});

describe("db down", () => {
  it("health returns 503 and instance does not crash on the session lookup, even with a cookie", async () => {
    const down = await createHarness();
    const { cookie: downCookie } = await loginAs(down.deps);
    await down.t.pool.end();
    const health = await down.app.request("/api/health", { headers: { cookie: downCookie } });
    expect(health.status).toBe(503);
    expect(await health.json()).toEqual({ ok: false, db: "down" });
  });
});
