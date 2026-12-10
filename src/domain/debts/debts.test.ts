import { describe, expect, it } from "vitest";
import { lookup } from "../budget/budget.fixtures";
import { makeTransaction } from "../statements/statements.fixtures";
import { debtRepaid, debtSummary } from "./debtSummary";
import type { Debt, RepaymentInputData } from "./debts.types";
import { repaymentTransactionIds } from "./repaymentIds";
import { suggestRepayments } from "./suggestRepayments";

const debt = (o: Partial<Debt> = {}): Debt => ({
  id: "d1",
  creditor: "Banque Exemple",
  amount: 3000,
  startDate: "2026-01-01",
  schedule: null,
  repayments: [],
  ...o,
});
const rep = (date: string, amount: number, transactionId: string | null = null) => ({ id: `${date}${amount}`, date, amount, transactionId });

describe("debtSummary", () => {
  it("computes repaid, remaining and progress", () => {
    const s = debtSummary(debt({ repayments: [rep("2026-02-01", 750), rep("2026-03-01", 750)] }), "2026-03-15");
    expect(debtRepaid(debt({ repayments: [rep("2026-02-01", 750)] }))).toBe(750);
    expect(s).toMatchObject({ debtId: "d1", repaid: 1500, remaining: 1500, progress: 0.5, settled: false });
  });

  it("caps progress and remaining when over repaid", () => {
    const s = debtSummary(debt({ repayments: [rep("2026-02-01", 3500)] }), "2026-03-01");
    expect(s).toMatchObject({ remaining: 0, progress: 1, settled: true, projectedEnd: null });
  });

  it("paces on the last 90 days divided by 3", () => {
    const d = debt({ repayments: [rep("2026-08-15", 999), rep("2026-10-05", 150), rep("2026-11-05", 150), rep("2026-12-05", 150)] });
    const s = debtSummary(d, "2026-12-10");
    expect(s.pace).toBe(150);
    expect(s.remaining).toBe(3000 - 1449);
    expect(s.projectedEnd).toBe("2027-11");
  });

  it("window is exclusive at the lower bound and inclusive at asOf", () => {
    const d = debt({ repayments: [rep("2026-09-11", 300), rep("2026-12-10", 300)] });
    expect(debtSummary(d, "2026-12-10").pace).toBe(100);
    const dayBefore = debt({ repayments: [rep("2026-09-10", 300)] });
    expect(debtSummary(dayBefore, "2026-12-10").pace).toBeNull();
    expect(debtSummary(debt({ repayments: [rep("2026-12-11", 300)] }), "2026-12-10").pace).toBeNull();
  });

  it("falls back to the schedule amount when there is no recent repayment", () => {
    const d = debt({ schedule: { monthlyAmount: 150, firstDueDate: "2026-01-05" }, repayments: [rep("2026-01-05", 150)] });
    const s = debtSummary(d, "2026-12-10");
    expect(s.pace).toBe(150);
    expect(s.projectedEnd).toBe("2028-07");
  });

  it("has no pace nor projection without repayments or schedule", () => {
    expect(debtSummary(debt(), "2026-12-10")).toMatchObject({ pace: null, projectedEnd: null, repaid: 0, progress: 0 });
  });

  it("projects the end month with ceil of remaining over pace", () => {
    const d = debt({ amount: 1000, schedule: { monthlyAmount: 400, firstDueDate: "2026-01-05" } });
    expect(debtSummary(d, "2026-11-20").projectedEnd).toBe("2027-02");
    const exact = debt({ amount: 800, schedule: { monthlyAmount: 400, firstDueDate: "2026-01-05" } });
    expect(debtSummary(exact, "2026-11-20").projectedEnd).toBe("2027-01");
  });
});

describe("repaymentTransactionIds", () => {
  it("collects linked transactions of every debt", () => {
    const ids = repaymentTransactionIds([debt({ repayments: [rep("2026-02-01", 10, "t1"), rep("2026-02-02", 10)] }), debt({ id: "d2", repayments: [rep("2026-02-01", 10, "t2")] })]);
    expect([...ids].sort()).toEqual(["t1", "t2"]);
  });
});

describe("suggestRepayments", () => {
  const input = (o: Partial<RepaymentInputData>): RepaymentInputData => ({
    debts: [debt({ schedule: { monthlyAmount: 150, firstDueDate: "2026-01-05" } })],
    transactions: [],
    accounts: [],
    lookup,
    excludedTransactionIds: new Set(),
    ...o,
  });
  const tx = (o = {}) => makeTransaction({ id: "t1", date: "2026-12-05", amount: -150, rawLabel: "Prêt Banque Exemple", ...o });

  it("suggests on label and amount with a score of 3", () => {
    const [s] = suggestRepayments(input({ transactions: [tx()] }));
    expect(s).toEqual({ id: "debt:t1", debtId: "d1", transactionId: "t1", date: "2026-12-05", amount: 150, score: 3 });
  });

  it("suggests on label alone (score 2) or amount alone (score 1)", () => {
    expect(suggestRepayments(input({ transactions: [tx({ amount: -90 })] }))[0].score).toBe(2);
    expect(suggestRepayments(input({ transactions: [tx({ rawLabel: "Virement" })] }))[0].score).toBe(1);
    expect(suggestRepayments(input({ transactions: [tx({ rawLabel: "Virement", amount: -90 })] }))).toEqual([]);
  });

  it("requires every creditor token of 3 letters or more in the label", () => {
    expect(suggestRepayments(input({ transactions: [tx({ rawLabel: "Banque Autre", amount: -90 })] }))).toEqual([]);
    expect(suggestRepayments(input({ transactions: [tx({ rawLabel: "BANQUE   exémple", amount: -90 })] }))).toHaveLength(1);
  });

  it("tolerates one percent on the amount", () => {
    const t = (amount: number) => suggestRepayments(input({ transactions: [tx({ rawLabel: "X", amount })] }));
    expect(t(-151.5)).toHaveLength(1);
    expect(t(-152)).toHaveLength(0);
  });

  it("ignores credits, transfers, linked transactions, excluded ones and earlier dates", () => {
    expect(suggestRepayments(input({ transactions: [tx({ amount: 150 })] }))).toEqual([]);
    expect(suggestRepayments(input({ transactions: [tx({ transferPairId: "p" })] }))).toEqual([]);
    expect(suggestRepayments(input({ transactions: [tx({ entryId: "e" })] }))).toEqual([]);
    expect(suggestRepayments(input({ transactions: [tx({ taxPaymentRef: "r" })] }))).toEqual([]);
    expect(suggestRepayments(input({ transactions: [tx({ expenseRef: "purchase:p" })] }))).toEqual([]);
    expect(suggestRepayments(input({ transactions: [tx()], excludedTransactionIds: new Set(["t1"]) }))).toEqual([]);
    expect(suggestRepayments(input({ transactions: [tx({ date: "2025-12-31" })] }))).toEqual([]);
  });

  it("skips transactions already used by a repayment and settled debts", () => {
    const used = debt({ id: "d2", creditor: "Autre", repayments: [rep("2026-12-05", 1, "t1")] });
    expect(suggestRepayments(input({ debts: [debt(), used], transactions: [tx()] }))).toEqual([]);
    const settled = debt({ amount: 100, repayments: [rep("2026-02-01", 100)] });
    expect(suggestRepayments(input({ debts: [settled], transactions: [tx()] }))).toEqual([]);
  });

  it("gives one suggestion per transaction, best score first", () => {
    const a = debt({ id: "a", creditor: "Banque Exemple" });
    const b = debt({ id: "b", creditor: "Autre Créancier", schedule: { monthlyAmount: 150, firstDueDate: "2026-01-05" } });
    const out = suggestRepayments(input({ debts: [b, a], transactions: [tx(), tx({ id: "t2", rawLabel: "Rien", amount: -150 })] }));
    expect(out.map((s) => [s.transactionId, s.debtId])).toEqual([["t1", "a"], ["t2", "b"]]);
  });

  it("converts foreign amounts to EUR", () => {
    const [s] = suggestRepayments(input({ transactions: [tx({ currency: "USD", amount: -100 })] }));
    expect(s.amount).toBeCloseTo(90);
    expect(suggestRepayments(input({ transactions: [tx({ currency: "CHF" })] }))).toEqual([]);
  });
});
