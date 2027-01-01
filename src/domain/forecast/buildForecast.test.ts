import { describe, expect, it } from "vitest";
import { makeEntry, makeProfile } from "../testing/fixtures";
import { buildForecast } from "./buildForecast";
import { forecastInput, monthlyProjection } from "./testing";

const at = (usd: number) => buildForecast(forecastInput({ fx: { USD: usd, GBP: 1, CHF: 1 }, projections: [monthlyProjection(1000)] }));

describe("buildForecast", () => {
  it("never moves received money, even without a typed EUR value", () => {
    const received = (usd: number) => at(usd).receipts.filter((r) => r.kind === "received").map((r) => r.eur);
    expect(received(0.5)).toEqual([870]);
    expect(received(2)).toEqual([870]);
    expect(at(2).ledger.yearStats(2027).caRecu).toBe(870);
  });

  it("applies the new rate to planned and projected money, and keeps a typed EUR value", () => {
    const input = forecastInput({ projections: [monthlyProjection(1000)] });
    input.entries.push(makeEntry({ date: "2027-03-20", amount: 1000, currency: "USD", eurReceived: 905, status: "prevu" }));
    const planned = buildForecast(input).receipts.filter((r) => r.kind === "planned");
    expect(planned.map((r) => r.eur)).toEqual([800, 905]);
    expect(at(0.5).receipts.find((r) => r.kind === "projected")?.eur).toBe(500);
  });

  it("does not mutate the profile or the entries", () => {
    const input = forecastInput();
    const before = structuredClone(input);
    buildForecast(input);
    expect(input).toEqual(before);
  });

  it("moves a late planned receipt to today", () => {
    const forecast = at(0.8);
    expect(forecast.receipts.find((r) => r.kind === "planned")).toMatchObject({ date: "2027-03-15", late: true });
  });

  it("keeps the month of a late receipt taken, and the month it lands in free", () => {
    const dates = at(0.8).receipts.filter((r) => r.kind === "projected").map((r) => r.date);
    expect(dates[0]).toBe("2027-03-31");
    const taken = buildForecast(
      forecastInput({
        today: "2027-02-15",
        entries: [makeEntry({ date: "2027-02-01", currency: "USD", status: "prevu" })],
        projections: [monthlyProjection(1000)],
        profile: makeProfile(),
      }),
    );
    expect(taken.receipts.filter((r) => r.kind === "projected")[0].date).toBe("2027-03-31");
  });
});
