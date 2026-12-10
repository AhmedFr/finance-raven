import { describe, expect, it } from "vitest";
import type { Entry } from "../../../domain/model.types";
import type { Transaction } from "../../../domain/statements/statements.types";
import { buildSubject } from "./buildSubject";

const entry = { id: "e1", date: "2026-11-05", label: "Mission", amount: 3000, currency: "EUR" } as Entry;
const tx = { id: "t1", accountId: "wise", date: "2026-11-06", amount: -1234, currency: "EUR", rawLabel: "URSSAF" } as Transaction;
const base = { entries: [entry], transactions: [tx], eurOf: (e: Entry) => e.amount, lookup: () => null };

describe("buildSubject", () => {
  it("uses the transaction date and account for a linked receipt", () => {
    const s = buildSubject({ ...base, request: { kind: "receipt", entryId: "e1", transactionId: "t1" } });
    expect(s).toMatchObject({ label: "Mission", date: "2026-11-06", amount: 3000, fixedAccountId: "wise", entryId: "e1" });
  });
  it("uses the entry date without transaction", () => {
    const s = buildSubject({ ...base, request: { kind: "receipt", entryId: "e1", transactionId: null } });
    expect(s).toMatchObject({ date: "2026-11-05", fixedAccountId: null });
  });
  it("uses the absolute payment amount for a tax payment", () => {
    const s = buildSubject({ ...base, request: { kind: "tax_payment", transactionId: "t1", ref: "r" } });
    expect(s).toMatchObject({ amount: 1234, date: "2026-11-06", entryId: null });
  });
  it("returns null when the data is missing", () => {
    expect(buildSubject({ ...base, request: { kind: "receipt", entryId: "zz", transactionId: null } })).toBeNull();
    expect(buildSubject({ ...base, request: { kind: "tax_payment", transactionId: "zz", ref: "r" } })).toBeNull();
  });
});
