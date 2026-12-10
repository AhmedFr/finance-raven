import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createHarness } from "../../test/appHarness";
import type { Harness } from "../../test/appHarness";
import { testConfig, testDeps } from "../../test/testConfig";
import { ecbRates } from "../db/schema";
import { ecbXml, stubFetch } from "./ecbFixtures";
import { insertRates, listRates } from "./ecbRepository";
import { startEcbScheduler } from "./scheduler";
import { syncEcbRates } from "./syncEcb";

let h: Harness;
beforeAll(async () => {
  h = await createHarness();
});
afterAll(async () => {
  await h.t.close();
});

const BASE = "http://ecb.invalid/stats/eurofxref";
const NOW = new Date("2026-12-10T12:00:00Z");
const deps = () => testDeps(h.t.db, { now: () => NOW, config: testConfig({ ecbBaseUrl: BASE }) });
const logs: string[] = [];
const log = (line: string) => void logs.push(line);

const hist = ecbXml({
  "2026-12-09": { USD: 1.0512, GBP: 0.8431, CHF: 0.9301, JPY: 160.1 },
  "2026-12-08": { USD: 1.0498, GBP: 0.8422, CHF: 0.9295, JPY: 159.8 },
});

describe("ECB sync", () => {
  it("fetches the historical file when the table is empty and keeps only the app currencies", async () => {
    const stub = stubFetch(() => new Response(hist));
    expect(await syncEcbRates(deps(), { fetchImpl: stub.fetchImpl, log })).toBe(6);
    expect(stub.urls).toEqual([`${BASE}/eurofxref-hist.xml`]);
    const rates = await listRates(h.t.db, "2026-12-01", "2026-12-31");
    expect(rates).toHaveLength(6);
    expect(rates.some((r) => r.currency === "JPY")).toBe(false);
    expect(rates).toContainEqual({ date: "2026-12-09", currency: "USD", perEur: 1.0512 });
    expect(JSON.parse(logs.at(-1)!)).toMatchObject({ level: "info", message: "ecb sync", inserted: 6 });
  });

  it("fetches the daily file when the latest date is recent and ignores known rates", async () => {
    const stub = stubFetch(() => new Response(ecbXml({ "2026-12-09": { USD: 9 }, "2026-12-10": { USD: 1.0521 } })));
    expect(await syncEcbRates(deps(), { fetchImpl: stub.fetchImpl, log })).toBe(1);
    expect(stub.urls).toEqual([`${BASE}/eurofxref-daily.xml`]);
    const rates = await listRates(h.t.db, "2026-12-09", "2026-12-10");
    expect(rates.find((r) => r.date === "2026-12-09" && r.currency === "USD")?.perEur).toBe(1.0512);
    expect(rates.find((r) => r.date === "2026-12-10" && r.currency === "USD")?.perEur).toBe(1.0521);
  });

  it("fetches the 90 days file when the latest date is older than 4 days", async () => {
    const stub = stubFetch(() => new Response(ecbXml({ "2026-12-10": { USD: 1.0521 } })));
    const later = { ...deps(), now: () => new Date("2026-12-20T12:00:00Z") };
    await syncEcbRates(later, { fetchImpl: stub.fetchImpl, log });
    expect(stub.urls).toEqual([`${BASE}/eurofxref-hist-90d.xml`]);
  });

  it("fetches the historical file when the latest date is older than 85 days", async () => {
    const stub = stubFetch(() => new Response(ecbXml({ "2027-03-30": { USD: 1.1 } })));
    const later = { ...deps(), now: () => new Date("2027-03-30T12:00:00Z") };
    await syncEcbRates(later, { fetchImpl: stub.fetchImpl, log });
    expect(stub.urls).toEqual([`${BASE}/eurofxref-hist.xml`]);
  });

  it("inserts a whole run atomically", async () => {
    const rates = [
      { date: "2030-01-01", currency: "USD", perEur: 1.1 },
      { date: "2030-01-02", currency: "USD", perEur: null as unknown as number },
    ];
    const before = (await h.t.db.select().from(ecbRates)).length;
    await expect(insertRates(h.t.db, rates)).rejects.toThrow();
    expect(await h.t.db.select().from(ecbRates)).toHaveLength(before);
  });

  it("logs a failure and does not throw", async () => {
    const before = await h.t.db.select().from(ecbRates);
    const failing = stubFetch(() => new Response("down", { status: 503 }));
    expect(await syncEcbRates(deps(), { fetchImpl: failing.fetchImpl, log })).toBe(0);
    expect(JSON.parse(logs.at(-1)!)).toMatchObject({ level: "error", message: "ecb sync failed", error: "ECB answered 503" });
    const throwing = stubFetch(() => {
      throw new Error("network down");
    });
    expect(await syncEcbRates(deps(), { fetchImpl: throwing.fetchImpl, log })).toBe(0);
    expect(JSON.parse(logs.at(-1)!)).toMatchObject({ level: "error", error: "network down" });
    expect(await h.t.db.select().from(ecbRates)).toHaveLength(before.length);
  });

  it("does not start when sync is off", async () => {
    const stub = stubFetch(() => new Response(hist));
    const stop = startEcbScheduler(deps(), { fetchImpl: stub.fetchImpl, log });
    stop();
    expect(stub.urls).toEqual([]);
  });

  it("starts a sync immediately when enabled", async () => {
    const stub = stubFetch(() => new Response(hist));
    const enabled = testDeps(h.t.db, { now: () => NOW, config: testConfig({ ecbBaseUrl: BASE, ecbSync: true }) });
    const stop = startEcbScheduler(enabled, { fetchImpl: stub.fetchImpl, log });
    stop();
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(stub.urls).toHaveLength(1);
  });
});
