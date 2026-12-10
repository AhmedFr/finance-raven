import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { serializeBackup } from "../../../src/backup/backup";
import { defaultGuide } from "../../../src/domain/guide";
import type { GuideData } from "../../../src/domain/guide";
import { buildDemoData } from "../../../src/store/demo";
import { createHarness } from "../../test/appHarness";
import type { Harness } from "../../test/appHarness";
import { loginAs } from "../../test/loginAs";
import { appState } from "../db/schema/appState";
import { STORE_VERSION, initialState } from "../shared";
import type { AppState } from "../shared";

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
const headers = () => ({ cookie, "content-type": "application/json" });
const get = () => h.app.request("/api/state", { headers: { cookie } });
const put = (body: unknown) => h.app.request("/api/state", { method: "PUT", headers: headers(), body: JSON.stringify(body) });
const importText = (text: string) => h.app.request("/api/state/import", { method: "POST", headers: headers(), body: text });

const guide: GuideData = { skippedSteps: ["budget", "notifications"], checklistHidden: true, tour: "done", hiddenIntros: ["accueil", "budget"] };

describe("state guide", () => {
  it("reads a stored schema version 7 back with the default guide and the new schema version", async () => {
    const t = await createHarness();
    try {
      const { cookie: c } = await loginAs(t.deps);
      const { guide: _g, ...legacy } = initialState(TODAY);
      await t.t.db.insert(appState).values({ revision: 3, schemaVersion: 7, data: legacy as unknown as AppState });
      const doc = await (await t.app.request("/api/state", { headers: { cookie: c } })).json();
      expect(doc.schemaVersion).toBe(STORE_VERSION);
      expect(doc.data.guide).toEqual(defaultGuide());
    } finally {
      await t.t.close();
    }
  });

  it("round trips the guide through PUT /api/state", async () => {
    const res = await put({ baseRevision: 0, schemaVersion: STORE_VERSION, data: { ...initialState(TODAY), guide } });
    expect(res.status).toBe(200);
    expect((await (await get()).json()).data.guide).toEqual(guide);
  });

  it("rejects an invalid guide", async () => {
    const res = await put({ baseRevision: 1, schemaVersion: STORE_VERSION, data: { ...initialState(TODAY), guide: { ...guide, tour: "soon" } } });
    expect(res.status).toBe(400);
  });

  it("keeps the instance guide when importing a backup without one", async () => {
    const json = JSON.parse(serializeBackup(buildDemoData(TODAY), EMPTY, new Date("2026-12-10T10:00:00Z")));
    const { guide: _g, ...data } = json.data;
    const res = await importText(JSON.stringify({ ...json, version: 8, data }));
    expect(res.status).toBe(200);
    expect((await (await get()).json()).data.guide).toEqual(guide);
  });

  it("replaces the instance guide with the one of a version 9 backup", async () => {
    const next: GuideData = { ...guide, checklistHidden: false, hiddenIntros: [] };
    const text = serializeBackup({ ...buildDemoData(TODAY), guide: next }, EMPTY, new Date("2026-12-10T10:00:00Z"));
    const res = await importText(text);
    expect(res.status).toBe(200);
    expect((await (await get()).json()).data.guide).toEqual(next);
  });
});
