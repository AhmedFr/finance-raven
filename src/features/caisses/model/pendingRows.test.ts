import { describe, expect, it } from "vitest";
import type { Entry } from "../../../domain/model.types";
import type { Transaction } from "../../../domain/statements/statements.types";
import { pendingRows } from "./pendingRows";

const entry: Entry = { id: "e1", date: "2026-11-06", sourceId: "s", label: "Mission novembre", amount: 3000, currency: "EUR", eurReceived: null, status: "recu", zone: "FR" };
const tx = (over: Partial<Transaction> = {}): Transaction => ({
  id: "t1", accountId: "a", statementId: null, date: "2026-11-06", amount: 3000, currency: "EUR", rawLabel: "VIR", counterparty: null,
  fingerprint: "f", categoryId: null, transferPairId: null, entryId: "e1", taxPaymentRef: null, ...over,
});
const lookup = () => 1;

describe("pendingRows", () => {
  it("titles a receipt with the entry label and takes the amount from the transaction", () => {
    const [row] = pendingRows([{ kind: "receipt", entryId: "e1", transactionId: "t1" }], [entry], [tx()], lookup);
    expect(row).toMatchObject({ key: "receipt:tx:t1", title: "Mission novembre", date: "2026-11-06", amount: 3000 });
  });

  it("falls back to the entry when there is no transaction", () => {
    const [row] = pendingRows([{ kind: "receipt", entryId: "e1", transactionId: null }], [entry], [], lookup);
    expect(row).toMatchObject({ key: "receipt:entry:e1", amount: 3000 });
  });

  it("describes a tax payment with the absolute amount", () => {
    const [row] = pendingRows([{ kind: "tax_payment", transactionId: "t2", ref: "urssaf" }], [], [tx({ id: "t2", amount: -1234, counterparty: "URSSAF", entryId: null, taxPaymentRef: "urssaf" })], lookup);
    expect(row).toMatchObject({ key: "tax:tx:t2", title: "Paiement d'impôt : URSSAF", amount: 1234 });
  });
});
