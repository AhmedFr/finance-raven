import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { serializeBackup } from "../../../src/backup/backup";
import { BACKUP_VERSION } from "../../../src/backup/backup.constants";
import { buildDemoData } from "../../../src/store/demo";
import { createHarness } from "../../test/appHarness";
import type { Harness } from "../../test/appHarness";
import { loginAs } from "../../test/loginAs";
import { STORE_VERSION, initialState } from "../shared";
import type { AppState } from "../shared";
import { appState } from "../db/schema/appState";

let h: Harness;
let cookie = "";
beforeAll(async () => {
  h = await createHarness();
  cookie = (await loginAs(h.deps)).cookie;
});
afterAll(async () => {
  await h.t.close();
});

const TODAY = "2026-12-10";
const EMPTY = { accounts: [], statements: [], transactions: [], balances: [], mappings: [] };
const authed = () => ({ cookie, "content-type": "application/json" });
const get = () => h.app.request("/api/state", { headers: { cookie } });
const put = (body: unknown) =>
  h.app.request("/api/state", { method: "PUT", headers: authed(), body: JSON.stringify(body) });
const importText = (text: string) =>
  h.app.request("/api/state/import", { method: "POST", headers: authed(), body: text });

const assets = [
  {
    id: "asset-1", label: "Voiture", kind: "vehicule" as const,
    valueHistory: [{ id: "value-1", date: "2026-12-01", amount: 8000 }, { id: "value-2", date: "2026-12-10", amount: 7500 }],
  },
];

describe("state patrimoine", () => {
  it("fills patrimoine defaults when a schema version 5 state is read", async () => {
    const t = await createHarness();
    try {
      const { cookie: c } = await loginAs(t.deps);
      const { patrimoine: _p, ...legacy } = initialState(TODAY);
      await t.t.db.insert(appState).values({ revision: 3, schemaVersion: 5, data: legacy as unknown as AppState });
      const doc = await (await t.app.request("/api/state", { headers: { cookie: c } })).json();
      expect(doc.revision).toBe(3);
      expect(doc.schemaVersion).toBe(STORE_VERSION);
      expect(doc.data.patrimoine).toEqual({ assets: [] });
    } finally {
      await t.t.close();
    }
  });

  it("round trips a state with assets", async () => {
    const data: AppState = { ...initialState(TODAY), onboarded: true, patrimoine: { assets } };
    const saved = await put({ baseRevision: 0, schemaVersion: STORE_VERSION, data });
    expect(saved.status).toBe(200);
    const doc = await (await get()).json();
    expect(doc.data.patrimoine.assets).toEqual(assets);
  });

  it("keeps the assets of a v7 backup on import", async () => {
    const demo = buildDemoData(TODAY);
    const text = serializeBackup({ ...demo, patrimoine: { assets } }, EMPTY, new Date("2026-12-10T10:00:00Z"));
    expect(JSON.parse(text).version).toBe(BACKUP_VERSION);
    const res = await importText(text);
    expect(res.status).toBe(200);
    const doc = await res.json();
    expect(doc.schemaVersion).toBe(STORE_VERSION);
    expect(doc.data.patrimoine.assets).toEqual(assets);
    const read = await (await get()).json();
    expect(read.data.patrimoine.assets).toEqual(assets);
  });

  it("keeps the instance assets when a v6 backup predates them", async () => {
    const current = await (await get()).json();
    const seeded = await put({ baseRevision: current.revision, schemaVersion: STORE_VERSION, data: { ...current.data, patrimoine: { assets } } });
    expect(seeded.status).toBe(200);
    const demo = buildDemoData(TODAY);
    const json = JSON.parse(serializeBackup(demo, EMPTY, new Date("2026-12-10T10:00:00Z")));
    const { patrimoine: _p, control: _c, ...data } = json.data;
    const res = await importText(JSON.stringify({ ...json, version: 6, data }));
    expect(res.status).toBe(200);
    expect((await res.json()).data.patrimoine).toEqual({ assets });
  });

  it("gives default patrimoine to a v6 backup on an instance without assets", async () => {
    const t = await createHarness();
    try {
      const { cookie: c } = await loginAs(t.deps);
      const json = JSON.parse(serializeBackup(buildDemoData(TODAY), EMPTY, new Date("2026-12-10T10:00:00Z")));
      const { patrimoine: _p, control: _c, ...data } = json.data;
      const res = await t.app.request("/api/state/import", { method: "POST", headers: { cookie: c, "content-type": "application/json" }, body: JSON.stringify({ ...json, version: 6, data }) });
      expect(res.status).toBe(200);
      expect((await res.json()).data.patrimoine).toEqual({ assets: [] });
    } finally {
      await t.t.close();
    }
  });
});
