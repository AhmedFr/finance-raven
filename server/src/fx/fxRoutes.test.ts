import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createHarness } from "../../test/appHarness";
import type { Harness } from "../../test/appHarness";
import { loginAs } from "../../test/loginAs";
import { statementsClient } from "../../test/statementsHttp";
import { insertRates } from "./ecbRepository";

let h: Harness;
let api: ReturnType<typeof statementsClient>;
beforeAll(async () => {
  h = await createHarness();
  api = statementsClient(h, (await loginAs(h.deps)).cookie);
  await insertRates(h.t.db, [
    { date: "2026-11-02", currency: "USD", perEur: 1.05 },
    { date: "2026-11-02", currency: "GBP", perEur: 0.84 },
    { date: "2026-11-30", currency: "USD", perEur: 1.06 },
    { date: "2026-12-01", currency: "USD", perEur: 1.07 },
  ]);
});
afterAll(async () => {
  await h.t.close();
});

describe("GET /api/fx/rates", () => {
  it("returns the inclusive range ordered by date then currency", async () => {
    const res = await api.get("/api/fx/rates?from=2026-11-02&to=2026-11-30");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      rates: [
        { date: "2026-11-02", currency: "GBP", perEur: 0.84 },
        { date: "2026-11-02", currency: "USD", perEur: 1.05 },
        { date: "2026-11-30", currency: "USD", perEur: 1.06 },
      ],
    });
  });

  it("returns an empty list outside the data", async () => {
    expect(await (await api.get("/api/fx/rates?from=2020-01-01&to=2020-01-31")).json()).toEqual({ rates: [] });
  });

  it.each(["", "?from=2026-11-02", "?from=bad&to=2026-11-30", "?from=2026-12-01&to=2026-11-01"])(
    "rejects invalid parameters %s",
    async (query) => {
      expect((await api.get(`/api/fx/rates${query}`)).status).toBe(400);
    },
  );
});
