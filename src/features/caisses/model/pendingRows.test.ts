import { describe, expect, it } from "vitest";
import type { Entry } from "../../../domain/model.types";
import type { Transaction } from "../../../domain/statements/statements.types";
import { pendingRows } from "./pendingRows";

const entry: Entry = { id: "e1", date: "2026-11-06", sourceId: "s", label: "Mission novembre", amount: 3000, currency: "EUR", eurReceived: 2950, status: "recu", zone: "FR" };
const tx = (over: Partial<Transaction> = {}): Transaction => ({
  id: "t1", accountId: "a", statementId: null, date: "2026-11-06", amount: 3000, currency: "EUR", rawLabel: "VIR", counterparty: null,
  fingerprint: "f", categoryId: null, categoryRuleId: null, transferPairId: null, entryId: "e1", taxPaymentRef: null, expenseRef: null, ...over,
});
const base = { entries: [entry], transactions: [tx()], eurOf: (e: Entry) => e.eurReceived ?? e.amount, lookup: () => 1 };

describe("pendingRows", () => {
  it("titles a receipt with the entry label and uses the amount the sheet splits", () => {
    const [row] = pendingRows([{ kind: "receipt", entryId: "e1", transactionId: "t1" }], base);
    expect(row).toMatchObject({ key: "receipt:tx:t1", title: "Mission novembre", date: "2026-11-06", amount: 2950 });
  });

  it("works without a transaction", () => {
    const [row] = pendingRows([{ kind: "receipt", entryId: "e1", transactionId: null }], { ...base, transactions: [] });
    expect(row).toMatchObject({ key: "receipt:entry:e1", amount: 2950, date: "2026-11-06" });
  });

  it("describes a tax payment with its label and the absolute amount", () => {
    const [row] = pendingRows(
      [{ kind: "tax_payment", transactionId: "t2", ref: "ir:2025" }],
      { ...base, transactions: [tx({ id: "t2", amount: -1234, entryId: null, taxPaymentRef: "ir:2025" })] },
    );
    expect(row).toMatchObject({ key: "tax:tx:t2", amount: 1234 });
    expect(row.title).toBe("Impôt sur le revenu 2025");
  });
});
