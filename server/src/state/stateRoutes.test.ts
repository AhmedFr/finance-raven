import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { serializeBackup } from "../../../src/backup/backup";
import { buildDemoData } from "../../../src/store/demo";
import { createHarness } from "../../test/appHarness";
import type { Harness } from "../../test/appHarness";
import { loginAs } from "../../test/loginAs";
import { STORE_VERSION, initialState } from "../shared";
import type { AppState } from "../shared";
import { appState } from "../db/schema/appState";
import { defaultBudget } from "../../../src/domain/budget";

let h: Harness;
let cookie = "";
beforeAll(async () => {
  h = await createHarness();
  cookie = (await loginAs(h.deps)).cookie;
});
afterAll(async () => {
  await h.t.close();
});

const TODAY = "2026-10-09";
const EMPTY = { accounts: [], statements: [], transactions: [], balances: [], mappings: [] };
const authed = () => ({ cookie, "content-type": "application/json" });
const get = () => h.app.request("/api/state", { headers: { cookie } });
const put = (body: unknown) =>
  h.app.request("/api/state", { method: "PUT", headers: authed(), body: JSON.stringify(body) });
const importText = (text: string) =>
  h.app.request("/api/state/import", { method: "POST", headers: authed(), body: text });

function state(label: string): AppState {
  const s = initialState(TODAY);
  return { ...s, onboarded: true, profile: { ...s.profile, otherIncomeByYear: { "2026": label.length } } };
}

describe("state routes", () => {
  it("requires a session", async () => {
    const res = await h.app.request("/api/state");
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "unauthorized" });
    const write = await h.app.request("/api/state", { method: "PUT", headers: { "content-type": "application/json" }, body: "{}" });
    expect(write.status).toBe(401);
  });

  it("returns the empty document", async () => {
    const res = await get();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ revision: 0, schemaVersion: STORE_VERSION, data: null, updatedAt: null });
  });

  it("saves, increments the revision and reads back", async () => {
    const first = await put({ baseRevision: 0, schemaVersion: STORE_VERSION, data: state("a") });
    expect(first.status).toBe(200);
    expect(await first.json()).toMatchObject({ revision: 1 });
    const second = await put({ baseRevision: 1, schemaVersion: STORE_VERSION, data: state("bb") });
    expect(await second.json()).toMatchObject({ revision: 2 });
    const doc = await (await get()).json();
    expect(doc).toMatchObject({ revision: 2, schemaVersion: STORE_VERSION, data: state("bb") });
  });

  it("answers 409 with the current document on a stale base", async () => {
    const res = await put({ baseRevision: 1, schemaVersion: STORE_VERSION, data: state("ccc") });
    expect(res.status).toBe(409);
    const body = await res.json();
    expect(body).toMatchObject({ error: "conflict", current: { revision: 2, data: state("bb") } });
  });

  it("lets only one of two concurrent writes win", async () => {
    const base = (await (await get()).json()).revision as number;
    const results = await Promise.all(
      ["x", "yy", "zzz", "wwww"].map((l) => put({ baseRevision: base, schemaVersion: STORE_VERSION, data: state(l) })),
    );
    const statuses = results.map((r) => r.status).sort();
    expect(statuses).toEqual([200, 409, 409, 409]);
    expect((await (await get()).json()).revision).toBe(base + 1);
  });

  it("rejects a schema mismatch", async () => {
    const res = await put({ baseRevision: 0, schemaVersion: STORE_VERSION + 1, data: state("a") });
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ error: "schema_mismatch" });
  });

  it("rejects invalid data and malformed bodies", async () => {
    const bad = await put({ baseRevision: 0, schemaVersion: STORE_VERSION, data: { nope: true } });
    expect(bad.status).toBe(400);
    expect(await bad.json()).toMatchObject({ error: "invalid_request" });
    const garbage = await h.app.request("/api/state", { method: "PUT", headers: authed(), body: "not json" });
    expect(garbage.status).toBe(400);
  });

  it("migrates an older stored schema version on read", async () => {
    const t = await createHarness();
    try {
      const { cookie: c } = await loginAs(t.deps);
      const { bascule: _b, expenses: _e, ...legacy } = state("a");
      await t.t.db.insert(appState).values({ revision: 4, schemaVersion: 1, data: legacy as unknown as AppState });
      const doc = await (await t.app.request("/api/state", { headers: { cookie: c } })).json();
      expect(doc.revision).toBe(4);
      expect(doc.schemaVersion).toBe(STORE_VERSION);
      expect(doc.data.expenses).toEqual({ purchases: [], subscriptions: [] });
      expect(doc.data.bascule.activities).toEqual([]);
    } finally {
      await t.t.close();
    }
  });
});

describe("state budget", () => {
  it("reads a stored schema version 3 back with the default budget", async () => {
    const t = await createHarness();
    try {
      const { cookie: c } = await loginAs(t.deps);
      const { budget: _b, ...legacy } = state("a");
      await t.t.db.insert(appState).values({ revision: 2, schemaVersion: 3, data: legacy as unknown as AppState });
      const doc = await (await t.app.request("/api/state", { headers: { cookie: c } })).json();
      expect(doc.schemaVersion).toBe(STORE_VERSION);
      expect(doc.data.budget).toEqual(defaultBudget());
    } finally {
      await t.t.close();
    }
  });

  it("accepts and returns a budget through PUT /api/state", async () => {
    const t = await createHarness();
    try {
      const { cookie: c } = await loginAs(t.deps);
      const s = state("a");
      const budget = {
        ...s.budget,
        totalTarget: 1500,
        categories: [...s.budget.categories, { id: "c-custom", label: "Sport", scope: "perso" as const, monthlyTarget: 40, archived: false }],
      };
      const res = await t.app.request("/api/state", {
        method: "PUT",
        headers: { cookie: c, "content-type": "application/json" },
        body: JSON.stringify({ baseRevision: 0, schemaVersion: STORE_VERSION, data: { ...s, budget } }),
      });
      expect(res.status).toBe(200);
      const doc = await (await t.app.request("/api/state", { headers: { cookie: c } })).json();
      expect(doc.data.budget).toEqual(budget);
    } finally {
      await t.t.close();
    }
  });
});

describe("state import", () => {
  const demo = buildDemoData(TODAY);
  const v4 = serializeBackup(demo, EMPTY, new Date("2026-10-09T10:00:00Z"));
  const v3 = JSON.stringify({
    ...JSON.parse(v4),
    version: 3,
    data: (({ statements: _s, ...rest }) => rest)(JSON.parse(v4).data),
  });
  const v2 = JSON.stringify({ ...JSON.parse(v3), version: 2, data: (({ expenses: _e, ...rest }) => rest)(JSON.parse(v3).data) });
  const v1 = JSON.stringify({
    ...JSON.parse(v3),
    version: 1,
    data: (({ expenses: _e, bascule: _b, ...rest }) => rest)(JSON.parse(v3).data),
  });

  it.each([
    ["v4", v4],
    ["v3", v3],
    ["v2", v2],
    ["v1", v1],
  ])("imports a %s backup as the state", async (_name, text) => {
    const res = await importText(text);
    expect(res.status).toBe(200);
    const doc = await res.json();
    expect(doc.data.onboarded).toBe(true);
    expect(doc.data.entries).toEqual(demo.entries);
    expect(doc.data.sources).toEqual(demo.sources);
    expect(doc.schemaVersion).toBe(STORE_VERSION);
    const read = await (await get()).json();
    expect(read.revision).toBe(doc.revision);
    expect(read.data.onboarded).toBe(true);
  });

  it("keeps v3 expenses and bumps the revision each import", async () => {
    const before = (await (await get()).json()).revision as number;
    const doc = await (await importText(v3)).json();
    expect(doc.revision).toBe(before + 1);
    expect(doc.data.expenses).toEqual(demo.expenses);
  });

  it("rejects an invalid backup with the French message", async () => {
    const res = await importText("hello");
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "invalid_backup", message: "Ce fichier n'est pas un JSON valide." });
    const other = await importText(JSON.stringify({ foo: 1 }));
    expect(await other.json()).toMatchObject({ message: "Ce fichier n'est pas une sauvegarde finance-raven valide." });
  });
});
