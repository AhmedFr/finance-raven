import { describe, expect, it } from "vitest";
import type { Source, SourceProjection } from "../../../domain/model.types";
import type { ProjectedReceipt } from "../../../domain/projection/projection.types";
import { buildProjectionRows, buildReceiptRows, lagsBySource } from "./projection.rows";

const sources: Source[] = [{ id: "a", name: "Acme Inc.", currency: "USD", zone: "HORS_UE" }];
const projections: SourceProjection[] = [
  { sourceId: "a", lagMonths: 1, segments: [{ id: "s", from: "2027-01-01", to: null, monthlyAmount: 100, currency: "USD" }] },
  { sourceId: "gone", lagMonths: 0, segments: [] },
];
const receipt = (receiptMonthIndex: number): ProjectedReceipt => ({
  sourceId: "a", receiptMonthIndex, workMonthIndexes: [], amount: 100, currency: "USD", eur: 87, zone: "HORS_UE",
});

describe("projection rows", () => {
  it("ignores projections whose source is missing", () => {
    const rows = buildProjectionRows(projections, sources);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ sourceName: "Acme Inc.", lag: 1 });
  });
  it("limits and labels receipts", () => {
    const rows = buildReceiptRows([2027 * 12, 2027 * 12 + 1, 2027 * 12 + 2].map(receipt), sources, 2);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ month: "janv. 2027", sourceName: "Acme Inc.", eur: 87 });
  });
  it("maps lags by source", () => {
    expect(lagsBySource(projections)).toEqual({ a: 1, gone: 0 });
  });
});
