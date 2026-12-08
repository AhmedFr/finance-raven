import type { ProjectionRow, ReceiptRow } from "./ProjectionList.types";

export const ROWS: ProjectionRow[] = [
  {
    sourceId: "a", sourceName: "Acme Inc.", lag: 1,
    segments: [
      { id: "s1", from: "2027-01-01", to: "2027-02-10", monthlyAmount: 5200, currency: "USD" },
      { id: "s2", from: "2027-02-11", to: null, monthlyAmount: 7800, currency: "USD" },
    ],
  },
  { sourceId: "b", sourceName: "Studio Nord", lag: 0, segments: [{ id: "s3", from: "2027-01-01", to: null, monthlyAmount: 1500, currency: "EUR" }] },
];

export const RECEIPTS: ReceiptRow[] = [
  { key: "a-2027-02-USD", month: "févr. 2027", sourceName: "Acme Inc.", amount: 5200, currency: "USD", eur: 4524 },
  { key: "b-2027-01-EUR", month: "janv. 2027", sourceName: "Studio Nord", amount: 1500, currency: "EUR", eur: 1500 },
];
