import { describe, expect, it } from "vitest";
import { makeEntry, makeProfile } from "../testing/fixtures";
import { caBreakdown, caTotalOfYear, caYears } from "./caBreakdown";
import type { ProjectedReceipt } from "../projection/projection.types";
import type { Source } from "../model.types";

const sources: Source[] = [
  { id: "a", name: "Acme Inc.", currency: "USD", zone: "HORS_UE" },
  { id: "s", name: "Studio Nord", currency: "EUR", zone: "FR" },
];
const profile = makeProfile();

const receipt = (over: Partial<ProjectedReceipt>): ProjectedReceipt => ({
  sourceId: "a", receiptMonthIndex: 2027 * 12, workMonthIndexes: [], amount: 1000, currency: "USD", eur: 870, zone: "HORS_UE", ...over,
});

describe("caBreakdown", () => {
  it("splits real, planned and projected per year, client and currency", () => {
    const rows = caBreakdown({
      sources, profile,
      entries: [
        makeEntry({ sourceId: "a", currency: "USD", amount: 1000, eurReceived: 900, date: "2026-10-05", status: "recu" }),
        makeEntry({ sourceId: "a", currency: "USD", amount: 500, eurReceived: null, date: "2026-12-05", status: "prevu" }),
        makeEntry({ sourceId: "s", currency: "EUR", amount: 300, date: "2026-11-05", status: "recu" }),
      ],
      receipts: [receipt({}), receipt({ amount: 2000, eur: 1740 })],
    });
    expect(rows.map((r) => [r.year, r.sourceName, r.kind, r.amount, r.eur])).toEqual([
      [2026, "Acme Inc.", "real", 1000, 900],
      [2026, "Acme Inc.", "planned", 500, 435],
      [2026, "Studio Nord", "real", 300, 300],
      [2027, "Acme Inc.", "projected", 3000, 2610],
    ]);
  });

  it("sums entries of the same group and keeps currencies apart", () => {
    const rows = caBreakdown({
      sources, profile, receipts: [],
      entries: [
        makeEntry({ sourceId: "s", currency: "EUR", amount: 100 }),
        makeEntry({ sourceId: "s", currency: "EUR", amount: 50 }),
        makeEntry({ sourceId: "s", currency: "USD", amount: 10, eurReceived: 9 }),
      ],
    });
    expect(rows).toHaveLength(2);
    expect(rows.find((r) => r.currency === "EUR")?.amount).toBe(150);
  });

  it("assigns a projected receipt to the year of its receipt month", () => {
    const rows = caBreakdown({ sources, profile, entries: [], receipts: [receipt({ receiptMonthIndex: 2026 * 12 + 11 }), receipt({ receiptMonthIndex: 2027 * 12 })] });
    expect(rows.map((r) => r.year)).toEqual([2026, 2027]);
  });

  it("totals a year in EUR and lists the years present", () => {
    const rows = caBreakdown({ sources, profile, receipts: [receipt({})], entries: [makeEntry({ sourceId: "s", amount: 400, date: "2026-10-05" })] });
    expect(caTotalOfYear(rows, 2026)).toBe(400);
    expect(caTotalOfYear(rows, 2027)).toBe(870);
    expect(caYears(rows)).toEqual([2026, 2027]);
  });
});
