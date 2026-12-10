import { describe, expect, it } from "vitest";
import type { Account, Transaction } from "../../../../domain/statements/statements.types";
import { filterTransactions, NO_FILTERS } from "./filterTransactions";

const accounts: Account[] = [
  { id: "pro", bank: "Wise", label: "Wise", currency: "EUR", scope: "pro", kind: "courant", openingBalance: null },
  { id: "perso", bank: "LCL", label: "LCL", currency: "EUR", scope: "perso", kind: "courant", openingBalance: null },
];
const tx = (id: string, accountId: string, date: string, amount: number, extra: Partial<Transaction> = {}): Transaction => ({
  id, accountId, statementId: null, date, amount, currency: "EUR", rawLabel: id, counterparty: null, fingerprint: id,
  categoryId: null, categoryRuleId: null, transferPairId: null, entryId: null, taxPaymentRef: null, expenseRef: null, ...extra,
});
const all = [
  tx("a", "pro", "2026-11-06", 3000),
  tx("b", "pro", "2026-11-12", -1500, { transferPairId: "p" }),
  tx("c", "perso", "2026-11-13", 1500, { transferPairId: "p" }),
  tx("d", "perso", "2026-12-02", -20),
  tx("e", "pro", "2026-12-03", 100, { entryId: "e1" }),
  tx("f", "pro", "2026-12-04", -50),
];
const run = (patch: Partial<typeof NO_FILTERS>, suggested: string[] = []) =>
  filterTransactions(all, { ...NO_FILTERS, ...patch }, { accounts, suggestedIds: new Set(suggested) }).map((t) => t.id);

describe("filterTransactions", () => {
  it("sorts by date descending without filters", () => {
    expect(run({})).toEqual(["f", "e", "d", "c", "b", "a"]);
  });
  it("filters by account, month and usage", () => {
    expect(run({ accountId: "perso" })).toEqual(["d", "c"]);
    expect(run({ month: "2026-11" })).toEqual(["c", "b", "a"]);
    expect(run({ scope: "pro" })).toEqual(["f", "e", "b", "a"]);
    expect(run({ scope: "perso", month: "2026-12" })).toEqual(["d"]);
  });
  it("keeps only internal transfers", () => {
    expect(run({ transfers: true })).toEqual(["c", "b"]);
  });
  it("keeps unreconciled pro inflows and suggested transactions", () => {
    expect(run({ toReconcile: true })).toEqual(["a"]);
    expect(run({ toReconcile: true }, ["f", "b"])).toEqual(["f", "a"]);
  });
});
