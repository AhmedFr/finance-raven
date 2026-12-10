import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb } from "../../test/testDb";
import type { TestDb } from "../../test/testDb";
import { buildAuthApp, cookieFrom, postJson } from "./authTestApp";

const CREDS = { email: "  Owner@Example.test ", password: "correct-horse-battery" };
let t: TestDb;
beforeAll(async () => {
  t = await createTestDb();
});
afterAll(async () => {
  await t.close();
});

describe("setup", () => {
  it("creates the owner and sets a lax httpOnly cookie without Secure", async () => {
    const { app } = buildAuthApp(t);
    const res = await postJson(app, "/api/setup", CREDS);
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ user: { email: "owner@example.test" } });
    const header = res.headers.get("set-cookie") ?? "";
    expect(header).toMatch(/^fr_session=/);
    expect(header).toContain("HttpOnly");
    expect(header).toContain("SameSite=Lax");
    expect(header).toContain("Path=/");
    expect(header).not.toContain("Secure");
    const probe = await app.request("/api/probe", { headers: { cookie: cookieFrom(res) } });
    expect(await probe.json()).toEqual({ email: "owner@example.test" });
  });

  it("answers 409 setup_done on a second setup", async () => {
    const { app } = buildAuthApp(t);
    const res = await postJson(app, "/api/setup", { email: "b@example.test", password: "another-long-password" });
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: "setup_done" });
  });

  it("rejects an invalid body", async () => {
    const { app } = buildAuthApp(t);
    const res = await postJson(app, "/api/setup", { email: "nope", password: "short" });
    expect(res.status).toBe(400);
  });
});

describe("setup on a fresh database", () => {
  it("adds Secure when cookieSecure is true", async () => {
    const fresh = await createTestDb();
    try {
      const { app } = buildAuthApp(fresh, { cookieSecure: true });
      const res = await postJson(app, "/api/setup", CREDS);
      expect(res.headers.get("set-cookie")).toContain("Secure");
    } finally {
      await fresh.close();
    }
  });

  it("requires the setup token", async () => {
    const fresh = await createTestDb();
    try {
      const { app } = buildAuthApp(fresh, { setupToken: "install-code" });
      const missing = await postJson(app, "/api/setup", CREDS);
      expect(missing.status).toBe(403);
      expect(await missing.json()).toEqual({ error: "setup_token_invalid" });
      const wrong = await postJson(app, "/api/setup", { ...CREDS, setupToken: "nope" });
      expect(wrong.status).toBe(403);
      const ok = await postJson(app, "/api/setup", { ...CREDS, setupToken: "install-code" });
      expect(ok.status).toBe(201);
    } finally {
      await fresh.close();
    }
  });

  it("turns a concurrent duplicate into 409", async () => {
    const fresh = await createTestDb();
    try {
      const { app } = buildAuthApp(fresh);
      const results = await Promise.all([postJson(app, "/api/setup", CREDS), postJson(app, "/api/setup", CREDS)]);
      expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    } finally {
      await fresh.close();
    }
  });
});
