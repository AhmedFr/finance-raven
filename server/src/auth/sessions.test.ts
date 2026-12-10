import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { sessions, webauthnChallenges } from "../db/schema";
import { loginAs } from "../../test/loginAs";
import { createTestDb } from "../../test/testDb";
import type { TestDb } from "../../test/testDb";
import { buildAuthApp } from "./authTestApp";
import { createChallenge } from "./challenges";
import { purgeExpired } from "./index";
import { hashToken } from "./sessions";

let t: TestDb;
beforeAll(async () => {
  t = await createTestDb();
});
afterAll(async () => {
  await t.close();
});

describe("sessions", () => {
  it("treats an expired session as anonymous, refreshes a stale one, and purges", async () => {
    const { app, deps, clock } = buildAuthApp(t);
    const { cookie } = await loginAs(deps);
    const token = cookie.split("=")[1] ?? "";
    const id = hashToken(token);
    const probe = () => app.request("/api/probe", { headers: { cookie } });
    expect((await probe()).status).toBe(200);

    const [before] = await t.db.select().from(sessions).where(eq(sessions.id, id));
    clock.advance(30 * 60 * 1000);
    await probe();
    const [soon] = await t.db.select().from(sessions).where(eq(sessions.id, id));
    expect(soon?.expiresAt.getTime()).toBe(before?.expiresAt.getTime());

    clock.advance(40 * 60 * 1000);
    const refreshed = await probe();
    expect(refreshed.headers.get("set-cookie")).toContain("fr_session=");
    const [after] = await t.db.select().from(sessions).where(eq(sessions.id, id));
    expect(after!.expiresAt.getTime()).toBeGreaterThan(before!.expiresAt.getTime());

    await createChallenge(deps, "authentication", "c", null);
    clock.advance(31 * 24 * 60 * 60 * 1000);
    expect((await probe()).status).toBe(401);
    await purgeExpired(deps);
    expect(await t.db.select().from(sessions)).toEqual([]);
    expect(await t.db.select().from(webauthnChallenges)).toEqual([]);
  });
});
