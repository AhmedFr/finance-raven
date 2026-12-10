import { describe, expect, it } from "vitest";
import { netWorth } from "./netWorth";
import { datedRates, makeAccount, makeAsset, makeDebt, makeSnapshot, makeTx, noTaxes } from "./networth.fixtures";
import type { NetWorthInput } from "./networth.types";

const input = (over: Partial<NetWorthInput> = {}): NetWorthInput => ({
  asOf: "2026-12-15", accounts: [], balances: [], transactions: [], lookup: datedRates, assets: [], debts: [], taxesDue: noTaxes, ...over,
});

describe("netWorth", () => {
  it("is zero with no data", () => {
    expect(netWorth(input())).toMatchObject({ total: 0, accountsTotal: 0, assetsTotal: 0, debtsTotal: 0, missingAccounts: 0 });
  });

  it("combines accounts in EUR, assets, debts and taxes", () => {
    const accounts = [makeAccount({ id: "e" }), makeAccount({ id: "u", currency: "USD" })];
    const balances = [
      makeSnapshot({ id: "s1", accountId: "e", date: "2026-11-30", amount: 5000 }),
      makeSnapshot({ id: "s2", accountId: "u", date: "2026-12-05", amount: 1000 }),
    ];
    const assets = [makeAsset({ id: "h", valueHistory: [{ id: "v", date: "2026-01-01", amount: 20000 }] })];
    const debts = [makeDebt({ amount: 3000, repayments: [{ date: "2026-06-01", amount: 500 }] })];
    const taxesDue = { urssaf: 400, ir: 100, cfe: 50.5, total: 550.5 };
    const result = netWorth(input({ accounts, balances, assets, debts, taxesDue }));
    expect(result.accountsTotal).toBe(5900);
    expect(result.assetsTotal).toBe(20000);
    expect(result.debtsTotal).toBe(2500);
    expect(result.total).toBe(5900 + 20000 - 2500 - 550.5);
    expect(result.debts).toEqual([{ debtId: "debt", creditor: "Banque Test", remaining: 2500 }]);
    expect(result.taxesDue).toBe(taxesDue);
  });

  it("excludes and counts accounts without balance or rate", () => {
    const accounts = [makeAccount({ id: "a" }), makeAccount({ id: "b" }), makeAccount({ id: "c", currency: "GBP" })];
    const balances = [
      makeSnapshot({ id: "s1", accountId: "a", amount: 100 }),
      makeSnapshot({ id: "s3", accountId: "c", amount: 70 }),
    ];
    const result = netWorth(input({ accounts, balances }));
    expect(result.accountsTotal).toBe(100);
    expect(result.missingAccounts).toBe(2);
    expect(result.accounts.map((l) => l.status)).toEqual(["ok", "missing_balance", "missing_rate"]);
  });

  it("uses the latest asset value at asOf and 0 with null date when none yet", () => {
    const assets = [
      makeAsset({ id: "a", valueHistory: [{ id: "1", date: "2026-01-01", amount: 100 }, { id: "2", date: "2026-12-01", amount: 150 }, { id: "3", date: "2027-01-01", amount: 999 }] }),
      makeAsset({ id: "b", valueHistory: [{ id: "4", date: "2027-01-01", amount: 500 }] }),
    ];
    const result = netWorth(input({ assets }));
    expect(result.assets).toEqual([
      { assetId: "a", label: "Bien", kind: "autre", amount: 150, date: "2026-12-01" },
      { assetId: "b", label: "Bien", kind: "autre", amount: 0, date: null },
    ]);
    expect(result.assetsTotal).toBe(150);
  });

  it("leaves repaid and not started debts out of the lines", () => {
    const debts = [
      makeDebt({ id: "paid", amount: 100, repayments: [{ date: "2026-02-01", amount: 100 }] }),
      makeDebt({ id: "future", startDate: "2027-01-01" }),
      makeDebt({ id: "open", amount: 80 }),
    ];
    const result = netWorth(input({ debts }));
    expect(result.debts.map((d) => d.debtId)).toEqual(["open"]);
    expect(result.debtsTotal).toBe(80);
  });

  it("can be negative", () => {
    const debts = [makeDebt({ amount: 1000 })];
    expect(netWorth(input({ debts, taxesDue: { urssaf: 10, ir: 0, cfe: 0, total: 10 } })).total).toBe(-1010);
  });

  it("counts transactions after the snapshot", () => {
    const accounts = [makeAccount()];
    const balances = [makeSnapshot({ date: "2026-11-30", amount: 100 })];
    const transactions = [makeTx({ date: "2026-12-02", amount: -30.5 }), makeTx({ id: "t2", date: "2026-12-20", amount: -1000 })];
    expect(netWorth(input({ accounts, balances, transactions })).accountsTotal).toBe(69.5);
  });
});
