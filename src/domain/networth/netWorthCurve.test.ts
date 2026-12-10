import { describe, expect, it } from "vitest";
import { netWorthCurve } from "./netWorthCurve";
import { datedRates, makeAccount, makeAsset, makeDebt, makeSnapshot } from "./networth.fixtures";
import type { CurveInput } from "./networth.types";

const input = (over: Partial<CurveInput> = {}): CurveInput => ({
  asOf: "2026-12-15", accounts: [], balances: [], transactions: [], lookup: datedRates, assets: [], debts: [], ...over,
});

describe("netWorthCurve", () => {
  it("is empty with no data", () => {
    expect(netWorthCurve(input())).toEqual([]);
    expect(netWorthCurve(input({ accounts: [makeAccount()] }))).toEqual([]);
  });

  it("starts at the earliest dated data and ends at the month of asOf", () => {
    const balances = [makeSnapshot({ date: "2026-10-20", amount: 100 })];
    const points = netWorthCurve(input({ accounts: [makeAccount()], balances }));
    expect(points.map((p) => p.month)).toEqual(["2026-10", "2026-11", "2026-12"]);
  });

  it("uses month ends and asOf for the current month", () => {
    const balances = [makeSnapshot({ date: "2026-10-20", amount: 100 })];
    const points = netWorthCurve(input({ accounts: [makeAccount()], balances }));
    expect(points.map((p) => p.date)).toEqual(["2026-10-31", "2026-11-30", "2026-12-15"]);
  });

  it("handles leap year month ends", () => {
    const balances = [makeSnapshot({ date: "2028-01-10", amount: 1 })];
    const points = netWorthCurve(input({ asOf: "2028-03-05", accounts: [makeAccount()], balances }));
    expect(points.map((p) => p.date)).toEqual(["2028-01-31", "2028-02-29", "2028-03-05"]);
  });

  it("counts an account as missing before its first balance and totals from then", () => {
    const balances = [makeSnapshot({ date: "2026-11-10", amount: 100 })];
    const points = netWorthCurve(input({ asOf: "2026-12-15", accounts: [makeAccount()], balances }));
    expect(points.map((p) => [p.accounts, p.missingAccounts])).toEqual([[100, 0], [100, 0]]);
    const early = netWorthCurve(input({
      accounts: [makeAccount(), makeAccount({ id: "b", openingBalance: { date: "2026-10-05", amount: 40 } })],
      balances,
    }));
    expect(early.map((p) => [p.accounts, p.missingAccounts])).toEqual([[40, 1], [140, 0], [140, 0]]);
  });

  it("combines accounts, assets and debts at each month end without taxes", () => {
    const accounts = [makeAccount()];
    const balances = [
      makeSnapshot({ id: "s1", date: "2026-10-31", amount: 1000 }),
      makeSnapshot({ id: "s2", date: "2026-11-30", amount: 1500 }),
    ];
    const assets = [makeAsset({ valueHistory: [{ id: "v1", date: "2026-10-01", amount: 5000 }, { id: "v2", date: "2026-12-01", amount: 6000 }] })];
    const debts = [makeDebt({ amount: 2000, startDate: "2026-10-15", repayments: [{ date: "2026-11-15", amount: 300 }] })];
    const points = netWorthCurve(input({ accounts, balances, assets, debts }));
    expect(points).toEqual([
      { month: "2026-10", date: "2026-10-31", accounts: 1000, assets: 5000, debts: 2000, total: 4000, missingAccounts: 0 },
      { month: "2026-11", date: "2026-11-30", accounts: 1500, assets: 5000, debts: 1700, total: 4800, missingAccounts: 0 },
      { month: "2026-12", date: "2026-12-15", accounts: 1500, assets: 6000, debts: 1700, total: 5800, missingAccounts: 0 },
    ]);
  });

  it("converts each month with the rate of the balance date", () => {
    const accounts = [makeAccount({ currency: "USD" })];
    const balances = [
      makeSnapshot({ id: "s1", date: "2026-11-30", amount: 1000 }),
      makeSnapshot({ id: "s2", date: "2026-12-05", amount: 1000 }),
    ];
    const points = netWorthCurve(input({ accounts, balances }));
    expect(points.map((p) => p.accounts)).toEqual([800, 900]);
  });

  it("keeps the last maxMonths points, 24 by default", () => {
    const balances = [makeSnapshot({ date: "2020-01-15", amount: 10 })];
    const accounts = [makeAccount()];
    const all = netWorthCurve(input({ accounts, balances }));
    expect(all).toHaveLength(24);
    expect(all[0].month).toBe("2025-01");
    expect(all[23].month).toBe("2026-12");
    const three = netWorthCurve(input({ accounts, balances, maxMonths: 3 }));
    expect(three.map((p) => p.month)).toEqual(["2026-10", "2026-11", "2026-12"]);
  });

  it("returns a single point when the data starts in the month of asOf", () => {
    const points = netWorthCurve(input({ assets: [makeAsset({ valueHistory: [{ id: "v", date: "2026-12-02", amount: 10 }] })] }));
    expect(points).toHaveLength(1);
    expect(points[0]).toMatchObject({ month: "2026-12", date: "2026-12-15", assets: 10, total: 10 });
  });

  it("returns nothing when all data is after asOf", () => {
    const balances = [makeSnapshot({ date: "2027-02-10", amount: 1 })];
    expect(netWorthCurve(input({ accounts: [makeAccount()], balances }))).toEqual([]);
  });

  it("starts from a debt start date", () => {
    const points = netWorthCurve(input({ debts: [makeDebt({ amount: 10, startDate: "2026-11-02" })] }));
    expect(points.map((p) => p.total)).toEqual([-10, -10]);
  });
});
