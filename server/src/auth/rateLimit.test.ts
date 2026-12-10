import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedOwner } from "../../test/loginAs";
import { createTestDb } from "../../test/testDb";
import type { TestDb } from "../../test/testDb";
import { buildAuthApp, postJson } from "./authTestApp";

let t: TestDb;
beforeAll(async () => {
  t = await createTestDb();
  await seedOwner(buildAuthApp(t).deps);
});
afterAll(async () => {
  await t.close();
});

const BAD = { email: "owner@example.test", password: "wrong-password" };
const GOOD = { email: "owner@example.test", password: "correct-horse-battery" };

describe("login rate limit", () => {
  it("blocks after 5 failures, with Retry-After, and resets after the window", async () => {
    const { app, clock } = buildAuthApp(t);
    for (let i = 0; i < 5; i += 1) expect((await postJson(app, "/api/auth/login", BAD)).status).toBe(401);
    const blocked = await postJson(app, "/api/auth/login", GOOD);
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get("retry-after"))).toBeGreaterThan(0);
    const body = (await blocked.json()) as { error: string; retryAfterSeconds: number };
    expect(body.error).toBe("rate_limited");
    expect(body.retryAfterSeconds).toBe(900);
    clock.advance(15 * 60 * 1000 + 1000);
    expect((await postJson(app, "/api/auth/login", GOOD)).status).toBe(200);
  });

  it("clears the counter on success", async () => {
    const { app } = buildAuthApp(t);
    for (let i = 0; i < 4; i += 1) await postJson(app, "/api/auth/login", BAD);
    expect((await postJson(app, "/api/auth/login", GOOD)).status).toBe(200);
    for (let i = 0; i < 4; i += 1) expect((await postJson(app, "/api/auth/login", BAD)).status).toBe(401);
  });

  it("applies the global limit of 20 failures", async () => {
    const { app } = buildAuthApp(t, { trustProxy: true });
    for (let i = 0; i < 20; i += 1) {
      const res = await app.request("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": `10.0.0.${i}` },
        body: JSON.stringify(BAD),
      });
      expect(res.status).toBe(401);
    }
    const res = await app.request("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "10.9.9.9" },
      body: JSON.stringify(GOOD),
    });
    expect(res.status).toBe(429);
  });
});
