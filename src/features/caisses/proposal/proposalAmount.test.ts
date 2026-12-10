import { describe, expect, it } from "vitest";
import type { Entry } from "../../../domain/model.types";
import type { Transaction } from "../../../domain/statements/statements.types";
import { proposalAmount } from "./proposalAmount";

const entry = { id: "e1", amount: 3000, currency: "EUR" } as Entry;
const eur = { id: "t1", amount: -1234, currency: "EUR", date: "2026-11-06" } as Transaction;
const usd = { id: "t2", amount: -100, currency: "USD", date: "2026-11-06" } as Transaction;
const base = { entries: [entry], transactions: [eur, usd], eurOf: (e: Entry) => e.amount, lookup: () => null };

describe("proposalAmount", () => {
  it("uses the ledger value for a receipt", () => {
    expect(proposalAmount({ kind: "receipt", entryId: "e1", transactionId: null }, base)).toBe(3000);
    expect(proposalAmount({ kind: "receipt", entryId: "zz", transactionId: null }, base)).toBeNull();
  });
  it("uses the absolute payment amount for a tax payment", () => {
    expect(proposalAmount({ kind: "tax_payment", transactionId: "t1", ref: "r" }, base)).toBe(1234);
  });
  it("is null when the rate or the transaction is missing", () => {
    expect(proposalAmount({ kind: "tax_payment", transactionId: "t2", ref: "r" }, base)).toBeNull();
    expect(proposalAmount({ kind: "tax_payment", transactionId: "zz", ref: "r" }, base)).toBeNull();
  });
});
