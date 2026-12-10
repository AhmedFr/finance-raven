import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { sessions } from "../db/schema";
import { seedOwner } from "../../test/loginAs";
import { createTestDb } from "../../test/testDb";
import type { TestDb } from "../../test/testDb";
import { buildAuthApp, cookieFrom, postJson } from "./authTestApp";
import { hashToken } from "./sessions";

let t: TestDb;
beforeAll(async () => {
  t = await createTestDb();
  await seedOwner(buildAuthApp(t).deps);
});
afterAll(async () => {
  await t.close();
});

const GOOD = { email: "owner@example.test", password: "correct-horse-battery" };

describe("login and logout", () => {
  it("logs in with the right credentials", async () => {
    const { app } = buildAuthApp(t);
    const res = await postJson(app, "/api/auth/login", GOOD);
    expect(res.status).toBe(200);
    const probe = await app.request("/api/probe", { headers: { cookie: cookieFrom(res) } });
    expect(probe.status).toBe(200);
  });

  it("rejects a wrong password and an unknown email with 401", async () => {
    const { app } = buildAuthApp(t);
    const wrong = await postJson(app, "/api/auth/login", { ...GOOD, password: "wrong-password" });
    expect(wrong.status).toBe(401);
    expect(await wrong.json()).toEqual({ error: "invalid_credentials" });
    const unknown = await postJson(app, "/api/auth/login", { email: "x@example.test", password: "wrong-password" });
    expect(unknown.status).toBe(401);
  });

  it("answers 401 on a protected route without a cookie", async () => {
    const { app } = buildAuthApp(t);
    const res = await app.request("/api/probe");
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "unauthorized" });
  });

  it("logout deletes the session and clears the cookie", async () => {
    const { app } = buildAuthApp(t);
    const login = await postJson(app, "/api/auth/login", GOOD);
    const cookie = cookieFrom(login);
    const token = cookie.split("=")[1] ?? "";
    const out = await postJson(app, "/api/auth/logout", {}, cookie);
    expect(out.status).toBe(204);
    expect(out.headers.get("set-cookie")).toMatch(/fr_session=;/);
    expect(await t.db.select().from(sessions).where(eq(sessions.id, hashToken(token)))).toEqual([]);
    const probe = await app.request("/api/probe", { headers: { cookie } });
    expect(probe.status).toBe(401);
  });
});
