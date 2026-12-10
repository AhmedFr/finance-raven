import { describe, expect, it } from "vitest";
import { accountBalance, lastStatementDate } from "./balance";
import { makeAccount, makeTransaction } from "./statements.fixtures";
import type { BalanceSnapshot, Statement } from "./statements.types";

const snapshot = (overrides: Partial<BalanceSnapshot>): BalanceSnapshot => ({
  id: "b", accountId: "acc", statementId: null, date: "2026-11-30", amount: 1987.5, source: "releve", ...overrides,
});

describe("accountBalance", () => {
  const account = makeAccount({ id: "acc", openingBalance: { date: "2026-11-01", amount: 500 } });
  const txs = [
    makeTransaction({ accountId: "acc", date: "2026-11-03", amount: -8 }),
    makeTransaction({ accountId: "acc", date: "2026-11-06", amount: 3000 }),
    makeTransaction({ accountId: "acc", date: "2026-12-02", amount: -10 }),
    makeTransaction({ accountId: "other", date: "2026-12-02", amount: -999 }),
  ];

  it("uses the statement snapshot then later transactions", () => {
    expect(accountBalance(account, [snapshot({})], txs)).toEqual({ amount: 1977.5, date: "2026-12-02", source: "releve" });
  });
  it("does not count transactions on or before the snapshot date", () => {
    expect(accountBalance(account, [snapshot({})], txs, "2026-11-30")).toEqual({ amount: 1987.5, date: "2026-11-30", source: "releve" });
  });
  it("ignores snapshots after asOf and falls back to the opening balance", () => {
    expect(accountBalance(account, [snapshot({})], txs, "2026-11-10")).toEqual({ amount: 3492, date: "2026-11-06", source: "calcul" });
  });
  it("takes the snapshot that appears later in the array when two share a date", () => {
    const first = snapshot({ id: "first", date: "2026-11-28", amount: 100 });
    const second = snapshot({ id: "second", date: "2026-11-28", amount: 90 });
    expect(accountBalance(account, [first, second], [])?.amount).toBe(90);
    expect(accountBalance(account, [second, first], [])?.amount).toBe(100);
  });
  it("recomputes from the opening balance without snapshot", () => {
    expect(accountBalance(account, [], txs)).toEqual({ amount: 3482, date: "2026-12-02", source: "calcul" });
  });
  it("counts transactions on the opening date", () => {
    const sameDay = [makeTransaction({ accountId: "acc", date: "2026-11-01", amount: -50 })];
    expect(accountBalance(account, [], sameDay)?.amount).toBe(450);
  });
  it("is null without snapshot or opening balance", () => {
    expect(accountBalance(makeAccount({ id: "acc" }), [], txs)).toBeNull();
    expect(accountBalance(account, [], txs, "2026-10-01")).toBeNull();
  });
});

describe("lastStatementDate", () => {
  const st = (accountId: string, periodEnd: string) => ({ accountId, periodEnd }) as Statement;
  it("returns the latest period end of the account", () => {
    expect(lastStatementDate("a", [st("a", "2026-10-31"), st("a", "2026-11-30"), st("b", "2026-12-31")])).toBe("2026-11-30");
    expect(lastStatementDate("z", [st("a", "2026-10-31")])).toBeNull();
  });
});
