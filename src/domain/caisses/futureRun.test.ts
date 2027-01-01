import { describe, expect, it } from "vitest";
import { buildForecast } from "../forecast/buildForecast";
import { forecastInput, monthlyProjection } from "../forecast/testing";
import type { CaissesData } from "./caisses.types";
import { defaultCaisses } from "./defaults";
import { envelopeViews } from "./envelopeViews";
import { futureRun } from "./futureRun";
import { alloc, env } from "./testing";

const caisses: CaissesData = {
  ...defaultCaisses(),
  setupAt: "2027-01-01",
  envelopes: [env("near", 0, { goal: 1000 }), env("far", 1, { goal: 1_000_000 }), env("off", 2, { goal: 500 })],
  allocations: [alloc({ envelopeId: "near", amount: 300, date: "2027-03-01" }), alloc({ envelopeId: "far", amount: 50, date: "2027-03-01" })],
  rule: {
    steps: [
      { kind: "fixed", envelopeId: "near", amount: 400 },
      { kind: "fixed", envelopeId: "far", amount: 100 },
    ],
  },
};
const forecast = buildForecast(forecastInput({ projections: [monthlyProjection(1000)] }));
const future = futureRun(forecast, caisses, "2027-12-31");
const views = (run: typeof future | null) =>
  envelopeViews(caisses.envelopes, caisses.allocations, "2027-03-15", run).map((v) => v.projection);

describe("futureRun", () => {
  it("only runs money still to come, from the current balances", () => {
    expect(future.run.steps[0].date).toBe("2027-03-15");
    expect(future.run.steps[0].balances.near).toBe(700);
    expect(future.hasProjections).toBe(true);
  });

  it("feeds goal dates into the envelope views", () => {
    const [near, far, off] = views(future);
    expect(near).toMatchObject({ date: "2027-03-31", basis: "receipts", until: null });
    expect(far).toMatchObject({ date: null, basis: "receipts", until: "2027-12-31" });
    expect(off).toEqual(views(null)[2]);
  });

  it("keeps the recent pace when only planned money exists", () => {
    const planned = futureRun(buildForecast(forecastInput()), caisses, "2027-12-31");
    expect(views(planned)[1]).toEqual(views(null)[1]);
    expect(views(planned)[1].basis).toBe("pace");
  });
});
