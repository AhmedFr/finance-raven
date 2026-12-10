import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { serializeBackup } from "../../../src/backup/backup";
import { defaultControl } from "../../../src/domain/control";
import type { ControlData } from "../../../src/domain/control/control.types";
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

const TODAY = "2026-10-09";
const EMPTY = { accounts: [], statements: [], transactions: [], balances: [], mappings: [] };
const headers = () => ({ cookie, "content-type": "application/json" });
const get = () => h.app.request("/api/state", { headers: { cookie } });
const put = (body: unknown) => h.app.request("/api/state", { method: "PUT", headers: headers(), body: JSON.stringify(body) });

const control: ControlData = {
  declarations: [
    { id: "d1", periodKey: "m24320-24323", declaredCa: 4200, declaredContributions: 900, filedOn: "2026-10-05", proof: { kind: "reference", text: "AR 123" } },
    {
      id: "d2", periodKey: "m24324-24324", declaredCa: 800, declaredContributions: null, filedOn: "2026-11-05",
      proof: { kind: "file", fileName: "ar.pdf", sha256: "a".repeat(64), size: 12, mime: "application/pdf", stored: true },
    },
  ],
  journal: {
    events: [{ id: "j1", at: "2026-10-05T10:00:00.000Z", kind: "declaration_saved", summary: "Déclaration enregistrée", subjectId: "d1", changes: [{ field: "CA", before: "", after: "4200" }] }],
    dropped: 3,
  },
};

describe("state control", () => {
  it("reads a stored schema version 5 back with control defaults and the new schema version", async () => {
    const t = await createHarness();
    try {
      const { cookie: c } = await loginAs(t.deps);
      const { control: _c, ...legacy } = initialState(TODAY);
      await t.t.db.insert(appState).values({ revision: 3, schemaVersion: 5, data: legacy as unknown as AppState });
      const doc = await (await t.app.request("/api/state", { headers: { cookie: c } })).json();
      expect(doc.schemaVersion).toBe(STORE_VERSION);
      expect(doc.data.control).toEqual(defaultControl());
    } finally {
      await t.t.close();
    }
  });

  it("round trips declarations and journal through PUT /api/state", async () => {
    const res = await put({ baseRevision: 0, schemaVersion: STORE_VERSION, data: { ...initialState(TODAY), control } });
    expect(res.status).toBe(200);
    const doc = await (await get()).json();
    expect(doc.data.control).toEqual(control);
  });

  it("rejects an invalid declaration", async () => {
    const bad = { ...control, declarations: [{ ...control.declarations[0], filedOn: "hier" }] };
    const res = await put({ baseRevision: 1, schemaVersion: STORE_VERSION, data: { ...initialState(TODAY), control: bad } });
    expect(res.status).toBe(400);
  });

  it("keeps declarations and journal when importing a v7 backup", async () => {
    const demo = { ...buildDemoData(TODAY), control };
    const text = serializeBackup(demo, EMPTY, new Date("2026-10-09T10:00:00Z"));
    const res = await h.app.request("/api/state/import", { method: "POST", headers: headers(), body: text });
    expect(res.status).toBe(200);
    const doc = await (await get()).json();
    expect(doc.schemaVersion).toBe(STORE_VERSION);
    expect(doc.data.control.declarations).toEqual(control.declarations);
    const events = doc.data.control.journal.events;
    expect(events[events.length - 1]).toMatchObject({ kind: "backup_imported" });
    expect(events).toHaveLength(control.journal.events.length + 1);
  });

  it("gives an imported v6 backup the default control data", async () => {
    const json = JSON.parse(serializeBackup(buildDemoData(TODAY), EMPTY, new Date("2026-10-09T10:00:00Z")));
    const { control: _c, ...data } = json.data;
    const res = await h.app.request("/api/state/import", { method: "POST", headers: headers(), body: JSON.stringify({ ...json, version: 6, data }) });
    expect(res.status).toBe(200);
    const imported = (await (await get()).json()).data.control;
    expect(imported.declarations).toEqual(defaultControl().declarations);
    expect(imported.journal.events.map((e: { kind: string }) => e.kind)).toEqual(["backup_imported"]);
  });
});
