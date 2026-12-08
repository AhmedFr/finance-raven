import { describe, expect, it } from "vitest";
import type { ProjectionSegment, Source, SourceProjection } from "../model.types";
import { makeEntry, makeProfile } from "../testing/fixtures";
import { monthIndex } from "../dates/dates";
import { projectReceipts, segmentAmountForMonth } from "./projection";

const seg = (over: Partial<ProjectionSegment>): ProjectionSegment => ({
  id: "g1", from: "2027-01-01", to: null, monthlyAmount: 1000, currency: "EUR", ...over,
});
const source = (over: Partial<Source> = {}): Source => ({ id: "s1", name: "Acme Inc.", currency: "USD", zone: "HORS_UE", ...over });
const projection = (segments: ProjectionSegment[], lagMonths: 0 | 1 = 1): SourceProjection => ({ sourceId: "s1", lagMonths, segments });
const base = { profile: makeProfile(), today: "2026-12-08", untilMonthIndex: monthIndex(2027, 12), entries: [] };

describe("segmentAmountForMonth", () => {
  it("returns the full amount for a fully covered month and zero outside", () => {
    expect(segmentAmountForMonth(seg({}), monthIndex(2027, 5))).toBe(1000);
    expect(segmentAmountForMonth(seg({}), monthIndex(2026, 12))).toBe(0);
    expect(segmentAmountForMonth(seg({ to: "2027-02-28" }), monthIndex(2027, 3))).toBe(0);
  });

  it("prorates by calendar days", () => {
    expect(segmentAmountForMonth(seg({ from: "2027-03-16" }), monthIndex(2027, 3))).toBeCloseTo((1000 * 16) / 31);
    expect(segmentAmountForMonth(seg({ to: "2027-02-14" }), monthIndex(2027, 2))).toBeCloseTo((1000 * 14) / 28);
  });
});

describe("projectReceipts", () => {
  const twoSegments = [
    seg({ id: "a", from: "2027-01-01", to: "2027-03-15", monthlyAmount: 3000, currency: "USD" }),
    seg({ id: "b", from: "2027-03-16", monthlyAmount: 6000, currency: "USD" }),
  ];

  it("receives the March work month in April with lag 1", () => {
    const out = projectReceipts({ ...base, sources: [source()], projections: [projection(twoSegments)] });
    const april = out.find((r) => r.receiptMonthIndex === monthIndex(2027, 4));
    expect(april?.amount).toBeCloseTo((3000 * 15) / 31 + (6000 * 16) / 31);
    expect(april?.workMonthIndexes).toEqual([monthIndex(2027, 3)]);
    expect(april?.eur).toBeCloseTo(april!.amount * 0.87);
    expect(april?.zone).toBe("HORS_UE");
  });

  it("stops at untilMonthIndex for open-ended segments", () => {
    const out = projectReceipts({ ...base, sources: [source()], projections: [projection(twoSegments)] });
    expect(out.at(-1)?.receiptMonthIndex).toBe(monthIndex(2027, 12));
    expect(out[0].receiptMonthIndex).toBe(monthIndex(2027, 2));
  });

  it("receives in the work month with lag 0", () => {
    const out = projectReceipts({ ...base, sources: [source()], projections: [projection(twoSegments, 0)] });
    expect(out[0].receiptMonthIndex).toBe(monthIndex(2027, 1));
    expect(out).toHaveLength(12);
  });

  it("skips receipt months where the source already has an entry", () => {
    const entries = [makeEntry({ sourceId: "s1", date: "2027-04-10", status: "prevu" })];
    const out = projectReceipts({ ...base, entries, sources: [source()], projections: [projection(twoSegments)] });
    expect(out.some((r) => r.receiptMonthIndex === monthIndex(2027, 4))).toBe(false);
    expect(out.some((r) => r.receiptMonthIndex === monthIndex(2027, 5))).toBe(true);
  });

  it("does not project past months", () => {
    const out = projectReceipts({
      ...base, today: "2027-04-20", sources: [source()], projections: [projection(twoSegments)],
    });
    expect(out[0].receiptMonthIndex).toBe(monthIndex(2027, 4));
  });

  it("keeps EUR at 1 and aggregates per currency", () => {
    const mixed = [seg({ currency: "EUR", monthlyAmount: 500 }), seg({ id: "u", currency: "USD", monthlyAmount: 100 })];
    const out = projectReceipts({ ...base, sources: [source()], projections: [projection(mixed, 0)] });
    const jan = out.filter((r) => r.receiptMonthIndex === monthIndex(2027, 1));
    expect(jan).toHaveLength(2);
    expect(jan.find((r) => r.currency === "EUR")?.eur).toBe(500);
    expect(jan.find((r) => r.currency === "USD")?.eur).toBeCloseTo(87);
  });

  it("ignores projections of unknown sources", () => {
    expect(projectReceipts({ ...base, sources: [], projections: [projection(twoSegments)] })).toEqual([]);
  });
});
