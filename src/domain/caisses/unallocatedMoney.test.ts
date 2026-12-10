import { describe, expect, it } from "vitest";
import type { Account, BalanceSnapshot } from "../statements/statements.types";
import { unallocatedMoney } from "./unallocatedMoney";

const account = (id: string, currency: Account["currency"], opening: number | null): Account => ({
  id, bank: "B", label: id, currency, scope: "pro", kind: "courant",
  openingBalance: opening === null ? null : { date: "2026-01-01", amount: opening },
});
const lookup = (currency: string) => (currency === "USD" ? 0.5 : null);
const snap = (accountId: string, amount: number): BalanceSnapshot => ({ id: accountId, accountId, statementId: null, date: "2026-11-01", amount, source: "saisie" });

describe("unallocatedMoney", () => {
  it("sums EUR and converted USD accounts", () => {
    const r = unallocatedMoney({
      accounts: [account("a", "EUR", 1000), account("b", "USD", 200)],
      balances: [], transactions: [], lookup, allocated: 300.5,
    });
    expect(r).toEqual({ accountsTotal: 1100, allocated: 300.5, unallocated: 799.5, missingAccounts: 0 });
  });
  it("counts accounts without balance or without rate as missing", () => {
    const r = unallocatedMoney({
      accounts: [account("a", "EUR", null), account("b", "GBP", 100), account("c", "EUR", 50)],
      balances: [snap("c", 70)], transactions: [], lookup, allocated: 0,
    });
    expect(r).toMatchObject({ accountsTotal: 70, unallocated: 70, missingAccounts: 2 });
  });
  it("can be negative", () => {
    const r = unallocatedMoney({ accounts: [account("a", "EUR", 100)], balances: [], transactions: [], lookup, allocated: 250 });
    expect(r.unallocated).toBe(-150);
  });
});
