import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { passkeys } from "../db/schema";
import { loginAs } from "../../test/loginAs";
import { createTestDb } from "../../test/testDb";
import type { TestDb } from "../../test/testDb";
import { buildAuthApp, postJson } from "./authTestApp";
import type { AuthTestApp } from "./authTestApp";

let t: TestDb;
let h: AuthTestApp;
let cookie: string;
let userId: string;
beforeAll(async () => {
  t = await createTestDb();
  h = buildAuthApp(t);
  const login = await loginAs(h.deps);
  cookie = login.cookie;
  userId = login.user.id;
});
afterAll(async () => {
  await t.close();
});

const REGISTER_OPTIONS = "/api/auth/passkey/register/options";
const REGISTER_VERIFY = "/api/auth/passkey/register/verify";
const LOGIN_OPTIONS = "/api/auth/passkey/login/options";

async function challengeId(): Promise<string> {
  const res = await postJson(h.app, REGISTER_OPTIONS, {}, cookie);
  return ((await res.json()) as { challengeId: string }).challengeId;
}

describe("passkey registration", () => {
  it("requires a session for options", async () => {
    expect((await postJson(h.app, REGISTER_OPTIONS, {})).status).toBe(401);
  });

  it("returns options and a challengeId", async () => {
    const res = await postJson(h.app, REGISTER_OPTIONS, {}, cookie);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { challengeId: string; options: { challenge: string; rp: { id: string } } };
    expect(body.challengeId).toMatch(/^[0-9a-f-]{36}$/);
    expect(body.options.rp.id).toBe("localhost");
  });

  it("rejects a bogus response with passkey_failed, then the challenge is spent", async () => {
    const id = await challengeId();
    const bad = await postJson(h.app, REGISTER_VERIFY, { challengeId: id, response: { id: "x" } }, cookie);
    expect(bad.status).toBe(400);
    expect(await bad.json()).toEqual({ error: "passkey_failed" });
    const again = await postJson(h.app, REGISTER_VERIFY, { challengeId: id, response: { id: "x" } }, cookie);
    expect(await again.json()).toEqual({ error: "challenge_expired" });
  });

  it("rejects an unknown or expired challenge", async () => {
    const unknown = await postJson(h.app, REGISTER_VERIFY, { challengeId: randomUUID(), response: {} }, cookie);
    expect(await unknown.json()).toEqual({ error: "challenge_expired" });
    const id = await challengeId();
    h.clock.advance(6 * 60 * 1000);
    const expired = await postJson(h.app, REGISTER_VERIFY, { challengeId: id, response: {} }, cookie);
    expect(expired.status).toBe(400);
    expect(await expired.json()).toEqual({ error: "challenge_expired" });
  });
});

describe("passkey login, list and delete", () => {
  it("answers 409 no_passkey when none exist", async () => {
    const res = await postJson(h.app, LOGIN_OPTIONS, {});
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: "no_passkey" });
  });

  it("lists, offers login options and deletes", async () => {
    await t.db.insert(passkeys).values({
      id: "cred-1",
      userId,
      publicKey: "AAAA",
      deviceType: "multiDevice",
      label: "Passkey 2026-01-01",
    });
    const options = await postJson(h.app, LOGIN_OPTIONS, {});
    expect(options.status).toBe(200);
    const body = (await options.json()) as { options: { allowCredentials: { id: string }[] } };
    expect(body.options.allowCredentials.map((c) => c.id)).toEqual(["cred-1"]);

    const list = await h.app.request("/api/auth/passkeys", { headers: { cookie } });
    const listed = (await list.json()) as { passkeys: { id: string; lastUsedAt: string | null }[] };
    expect(listed.passkeys).toHaveLength(1);
    expect(listed.passkeys[0]?.lastUsedAt).toBeNull();
    expect((await h.app.request("/api/auth/passkeys")).status).toBe(401);

    const bogus = await postJson(h.app, "/api/auth/passkey/login/verify", { challengeId: (body as unknown as { challengeId: string }).challengeId, response: { id: "cred-1" } });
    expect(bogus.status).toBe(401);
    expect(await bogus.json()).toEqual({ error: "passkey_failed" });

    expect((await h.app.request("/api/auth/passkeys/missing", { method: "DELETE", headers: { cookie } })).status).toBe(404);
    expect((await h.app.request("/api/auth/passkeys/cred-1", { method: "DELETE", headers: { cookie } })).status).toBe(204);
    expect((await postJson(h.app, LOGIN_OPTIONS, {})).status).toBe(409);
  });
});
