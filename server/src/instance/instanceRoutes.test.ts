import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { loginAs } from "../../test/loginAs";
import { createHarness } from "../../test/appHarness";
import type { Harness } from "../../test/appHarness";

let h: Harness;
beforeAll(async () => {
  h = await createHarness();
});
afterAll(async () => {
  await h.t.close();
});

describe("instance routes", () => {
  it("reports health", async () => {
    const res = await h.app.request("/api/health");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, db: "up" });
  });

  it("describes a fresh instance", async () => {
    const res = await h.app.request("/api/instance");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      app: "finance-raven",
      mode: "instance",
      version: "0.0.0-test",
      setupRequired: true,
      setupTokenRequired: false,
      passkeyAvailable: false,
      user: null,
    });
  });

  it("describes an instance after setup, then a logged in session", async () => {
    const { cookie } = await loginAs(h.deps);
    const anonymous = await (await h.app.request("/api/instance")).json();
    expect(anonymous).toMatchObject({ setupRequired: false, setupTokenRequired: false, user: null });
    const logged = await (await h.app.request("/api/instance", { headers: { cookie } })).json();
    expect(logged).toMatchObject({ setupRequired: false, user: { email: "owner@example.test" } });
  });
});

describe("instance routes with a setup token", () => {
  it("requires the token only while setup is open", async () => {
    const guarded = await createHarness({ setupToken: "secret" });
    try {
      const info = await (await guarded.app.request("/api/instance")).json();
      expect(info).toMatchObject({ setupRequired: true, setupTokenRequired: true });
    } finally {
      await guarded.t.close();
    }
  });
});
