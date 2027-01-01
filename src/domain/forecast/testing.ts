import { monthIndex } from "../dates/dates";
import type { SourceProjection } from "../model.types";
import { makeEntry, makeProfile, makeSegment } from "../testing/fixtures";
import type { ForecastInput } from "./forecast.types";

export function forecastInput(over: Partial<ForecastInput> = {}): ForecastInput {
  return {
    profile: makeProfile(),
    sources: [{ id: "s1", name: "Acme Inc.", currency: "USD", zone: "HORS_UE" }],
    entries: [
      makeEntry({ date: "2027-01-10", amount: 1000, currency: "USD", status: "recu" }),
      makeEntry({ date: "2027-02-10", amount: 1000, currency: "USD", status: "prevu" }),
    ],
    projections: [],
    fx: { USD: 0.8, GBP: 1.1, CHF: 1 },
    today: "2027-03-15",
    untilMonthIndex: monthIndex(2027, 12),
    ...over,
  };
}

export const monthlyProjection = (monthlyAmount: number, from = "2027-01-01"): SourceProjection => ({
  sourceId: "s1",
  lagMonths: 0,
  segments: [makeSegment({ from, monthlyAmount, currency: "USD" })],
});
