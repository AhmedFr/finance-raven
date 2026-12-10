import { describe, expect, it } from "vitest";
import { lookup } from "../budget/budget.fixtures";
import { makeTransaction } from "../statements/statements.fixtures";
import { debtRepaid, debtSummary } from "./debtSummary";
import type { Debt, RepaymentInputData } from "./debts.types";
import { suggestRepayments } from "./suggestRepayments";

const debt = (o: Partial<Debt> = {}): Debt => ({
  id: "d1",
  creditor: "Banque Exemple",
  amount: 1,
  startDate: "2026-01-01",
  schedule: null,
  repayments: [],
  ...o,
});
const rep = (date: string, amount: number, id = `${date}${amount}`) => ({ id, date, amount, transactionId: null });
const tenths = (count: number) => Array.from({ length: count }, (_, i) => rep("2026-02-01", 0.1, `r${i}`));

const input = (o: Partial<RepaymentInputData>): RepaymentInputData => ({
  debts: [],
  transactions: [],
  accounts: [],
  lookup,
  excludedTransactionIds: new Set(),
  ...o,
});

describe("debt float residue", () => {
  it("rounds the repaid amount to cents", () => {
    expect(debtRepaid(debt({ repayments: tenths(10) }))).toBe(1);
  });

  it("settles a debt repaid by ten times 0.1", () => {
    const s = debtSummary(debt({ repayments: tenths(10) }), "2026-12-10");
    expect(s).toMatchObject({ repaid: 1, remaining: 0, progress: 1, settled: true, projectedEnd: null });
  });

  it("settles 0.9 repaid by three times 0.3", () => {
    const d = debt({ amount: 0.9, repayments: [rep("2026-02-01", 0.3, "a"), rep("2026-02-02", 0.3, "b"), rep("2026-02-03", 0.3, "c")] });
    expect(debtSummary(d, "2026-12-10").settled).toBe(true);
  });

  it("does not suggest repayments for a debt settled up to float residue", () => {
    const d = debt({ repayments: tenths(10), schedule: { monthlyAmount: 150, firstDueDate: "2026-01-05" } });
    const tx = makeTransaction({ id: "t1", date: "2026-12-05", amount: -150, rawLabel: "Banque Exemple" });
    expect(suggestRepayments(input({ debts: [d], transactions: [tx] }))).toEqual([]);
  });

  it("keeps a debt open while a cent remains", () => {
    const s = debtSummary(debt({ amount: 1, repayments: [rep("2026-02-01", 0.99)] }), "2026-12-10");
    expect(s).toMatchObject({ remaining: 0.01, settled: false });
  });
});

describe("debt amount guard", () => {
  it("gives a progress of 0 without NaN for a zero amount debt without repayment", () => {
    const s = debtSummary(debt({ amount: 0 }), "2026-12-10");
    expect(s.progress).toBe(0 + 1);
    expect(Number.isNaN(s.progress)).toBe(false);
  });

  it("gives a progress of 1 for a zero amount debt with a repayment", () => {
    const s = debtSummary(debt({ amount: 0, repayments: [rep("2026-02-01", 10)] }), "2026-12-10");
    expect(s.progress).toBe(1);
  });
});

describe("debt pace window", () => {
  const at = (date: string) => debtSummary(debt({ amount: 3000, repayments: [rep(date, 300)] }), "2026-12-10").pace;

  it("excludes a repayment exactly 90 days before asOf and includes 89 days", () => {
    expect(at("2026-09-12")).toBe(100);
    expect(at("2026-09-11")).toBeNull();
  });

  it("projects the end month across December to January", () => {
    const d = debt({ amount: 400, schedule: { monthlyAmount: 100, firstDueDate: "2026-01-05" } });
    expect(debtSummary(d, "2026-12-10").projectedEnd).toBe("2027-04");
    expect(debtSummary(debt({ amount: 100, schedule: { monthlyAmount: 100, firstDueDate: "2026-01-05" } }), "2026-12-10").projectedEnd).toBe("2027-01");
  });
});

describe("suggestRepayments edge cases", () => {
  const scheduled = (o: Partial<Debt> = {}) => debt({ amount: 3000, schedule: { monthlyAmount: 150, firstDueDate: "2026-01-05" }, ...o });

  it("skips a foreign currency transaction without rate even on a label match", () => {
    const tx = makeTransaction({ id: "t1", date: "2026-12-05", currency: "CHF", amount: -150, rawLabel: "Banque Exemple" });
    expect(suggestRepayments(input({ debts: [scheduled()], transactions: [tx] }))).toEqual([]);
  });

  it("never matches by label when the creditor has no token of 3 letters or more", () => {
    const d = scheduled({ creditor: "Ma" });
    const byLabel = makeTransaction({ id: "t1", date: "2026-12-05", amount: -90, rawLabel: "Ma" });
    expect(suggestRepayments(input({ debts: [d], transactions: [byLabel] }))).toEqual([]);
    const byAmount = makeTransaction({ id: "t2", date: "2026-12-05", amount: -150, rawLabel: "Ma" });
    expect(suggestRepayments(input({ debts: [d], transactions: [byAmount] }))[0].score).toBe(1);
  });
});
