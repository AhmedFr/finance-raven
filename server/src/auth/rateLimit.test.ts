import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedOwner } from "../../test/loginAs";
import { createTestDb } from "../../test/testDb";
import type { TestDb } from "../../test/testDb";
import { buildAuthApp, createClock, postJson } from "./authTestApp";
import { createRateLimiter } from "./rateLimiter";
import type { RateLimiter } from "./rateLimiter";

let t: TestDb;
beforeAll(async () => {
  t = await createTestDb();
  await seedOwner(buildAuthApp(t).deps);
});
afterAll(async () => {
  await t.close();
});

const sizeOf = (limiter: RateLimiter): number => limiter.trackedIps();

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

  it("limits parallel wrong logins from one IP to at most 5 non-429 responses", async () => {
    const { app } = buildAuthApp(t);
    const results = await Promise.all(Array.from({ length: 30 }, () => postJson(app, "/api/auth/login", BAD)));
    const statuses = results.map((res) => res.status);
    expect(statuses.filter((status) => status !== 429).length).toBeLessThanOrEqual(5);
    expect(statuses.filter((status) => status === 429).length).toBeGreaterThanOrEqual(25);
  });

  it("limits parallel wrong setup tokens", async () => {
    const empty = await createTestDb();
    try {
      const { app } = buildAuthApp(empty, { setupToken: "right-token" });
      const send = () =>
        postJson(app, "/api/setup", { email: "a@example.test", password: "long-enough-password", setupToken: "wrong" });
      const statuses = (await Promise.all(Array.from({ length: 30 }, send))).map((res) => res.status);
      expect(statuses.filter((status) => status !== 429).length).toBeLessThanOrEqual(5);
    } finally {
      await empty.close();
    }
  });

  it("uses the last X-Forwarded-For hop behind a trusted proxy", async () => {
    const { app } = buildAuthApp(t, { trustProxy: true });
    const send = (spoofed: string) =>
      app.request("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": `${spoofed}, 203.0.113.9` },
        body: JSON.stringify(BAD),
      });
    for (let i = 0; i < 5; i += 1) expect((await send(`10.1.1.${i}`)).status).toBe(401);
    expect((await send("10.2.2.2")).status).toBe(429);
  });
});

describe("rate limiter memory", () => {
  it("creates no entry for blocked or released attempts and prunes expired ones", () => {
    const clock = createClock();
    const limiter = createRateLimiter(clock.now);
    for (let i = 0; i < 1000; i += 1) limiter.reserve(`ip-${i}`).release();
    expect(sizeOf(limiter)).toBe(0);
    for (let i = 0; i < 20; i += 1) limiter.reserve(`failing-${i}`);
    expect(sizeOf(limiter)).toBe(20);
    for (let i = 0; i < 50; i += 1) expect(limiter.reserve(`blocked-${i}`).retryAfterSeconds).not.toBeNull();
    expect(sizeOf(limiter)).toBe(20);
    clock.advance(16 * 60 * 1000);
    limiter.reserve("later").release();
    expect(sizeOf(limiter)).toBe(0);
  });
});
