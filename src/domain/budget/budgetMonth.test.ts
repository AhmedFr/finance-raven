import { describe, expect, it } from "vitest";
import { makeAccount, makeTransaction } from "../statements/statements.fixtures";
import type { BudgetInput } from "./budget.types";
import { lookup, makeCategory } from "./budget.fixtures";
import { budgetMonth } from "./budgetMonth";

const perso = makeAccount({ id: "perso", scope: "perso" });
const pro = makeAccount({ id: "pro", scope: "pro" });
const usd = makeAccount({ id: "usd", scope: "perso", currency: "USD" });
const categories = [
  makeCategory({ id: "courses", label: "Courses", monthlyTarget: 300 }),
  makeCategory({ id: "loisirs", label: "Loisirs", monthlyTarget: 100 }),
  makeCategory({ id: "vieux", label: "Vieux", archived: true, monthlyTarget: 50 }),
  makeCategory({ id: "outils", label: "Outils", scope: "pro", monthlyTarget: 70 }),
  makeCategory({ id: "vide", label: "Vide" }),
];

const tx = (o: Parameters<typeof makeTransaction>[0]) => makeTransaction({ accountId: "perso", date: "2026-12-10", categoryId: "courses", ...o });

const run = (transactions: BudgetInput["transactions"], extra: Partial<BudgetInput> = {}) =>
  budgetMonth({ month: "2026-12", transactions, accounts: [perso, pro, usd], categories, totalTarget: null, lookup, ...extra });

describe("budgetMonth", () => {
  it("sums outflows per category and sorts by actual then label", () => {
    const m = run([tx({ amount: -60 }), tx({ amount: -20 }), tx({ amount: -30, categoryId: "loisirs" }), tx({ amount: -30, categoryId: "vide" })]);
    expect(m.lines.map((l) => [l.categoryId, l.actual, l.count])).toEqual([
      ["courses", 80, 2],
      ["loisirs", 30, 1],
      ["vide", 30, 1],
    ]);
    expect(m.lines[0]).toMatchObject({ label: "Courses", target: 300 });
  });

  it("lists non archived perso categories with zero and hides archived or pro ones without transactions", () => {
    const m = run([]);
    expect(m.lines.map((l) => l.categoryId).sort()).toEqual(["courses", "loisirs", "vide"]);
    expect(m.lines.every((l) => l.actual === 0)).toBe(true);
  });

  it("adds archived and pro categories that have personal transactions", () => {
    const m = run([tx({ amount: -5, categoryId: "vieux" }), tx({ amount: -7, categoryId: "outils" })]);
    expect(m.lines.map((l) => l.categoryId)).toEqual(expect.arrayContaining(["vieux", "outils"]));
    expect(m.lines.find((l) => l.categoryId === "vieux")).toMatchObject({ actual: 5, archived: true });
  });

  it("excludes transfers, pro accounts and other months", () => {
    const m = run([
      tx({ amount: -10 }),
      tx({ amount: -99, transferPairId: "p" }),
      tx({ amount: -99, accountId: "pro" }),
      tx({ amount: -99, date: "2026-11-30" }),
      tx({ amount: -99, date: "2027-01-01" }),
    ]);
    expect(m.total).toBe(10);
  });

  it("subtracts refunds and ignores uncategorised inflows", () => {
    const m = run([tx({ amount: -50 }), tx({ amount: 20 }), tx({ amount: 1000, categoryId: null })]);
    expect(m.lines.find((l) => l.categoryId === "courses")?.actual).toBe(30);
    expect(m.total).toBe(30);
    expect(m.uncategorizedOutflow).toBe(0);
  });

  it("includes uncategorised outflow in the total and queue sorted by date then id", () => {
    const m = run([
      tx({ id: "b", amount: -15, categoryId: null, date: "2026-12-05" }),
      tx({ id: "a", amount: -5, categoryId: null, date: "2026-12-05" }),
      tx({ id: "c", amount: 4, categoryId: null, date: "2026-12-01" }),
      tx({ amount: -10 }),
    ]);
    expect(m.uncategorizedOutflow).toBe(20);
    expect(m.total).toBe(30);
    expect(m.uncategorized.map((u) => u.transaction.id)).toEqual(["c", "a", "b"]);
    expect(m.uncategorized[1].eur).toBe(-5);
  });

  it("converts USD and counts unconverted currencies", () => {
    const m = run([tx({ accountId: "usd", currency: "USD", amount: -100 }), tx({ currency: "CHF", amount: -40 })]);
    expect(m.total).toBeCloseTo(90);
    expect(m.unconverted).toBe(1);
    expect(m.lines.find((l) => l.categoryId === "courses")?.count).toBe(2);
  });

  it("uses the explicit total target, else the sum of perso targets, else null", () => {
    expect(run([], { totalTarget: 999 }).totalTarget).toBe(999);
    expect(run([], { totalTarget: 0 }).totalTarget).toBe(0);
    expect(run([]).totalTarget).toBe(400);
    expect(run([], { categories: [makeCategory({ id: "courses" })] }).totalTarget).toBeNull();
  });

  it("averages the 3 and 12 previous months over covered months only", () => {
    const m = run([
      tx({ amount: -100, date: "2026-11-10" }),
      tx({ amount: -50, date: "2026-09-10" }),
      tx({ amount: -30, date: "2026-03-10", categoryId: "loisirs" }),
      tx({ amount: -999, date: "2026-12-10" }),
      tx({ amount: -999, date: "2027-01-10" }),
      tx({ amount: -999, date: "2025-11-10" }),
    ]);
    const courses = m.lines.find((l) => l.categoryId === "courses");
    expect(courses?.avg3).toBeCloseTo(75);
    expect(courses?.avg12).toBeCloseTo(150 / 3);
    const loisirs = m.lines.find((l) => l.categoryId === "loisirs");
    expect(loisirs?.avg3).toBe(0);
    expect(loisirs?.avg12).toBeCloseTo(10);
    expect(m.totalAvg3).toBeCloseTo(75);
    expect(m.totalAvg12).toBeCloseTo(180 / 3);
  });

  it("returns null averages without covered months", () => {
    const m = run([tx({ amount: -10 })]);
    expect(m.totalAvg3).toBeNull();
    expect(m.totalAvg12).toBeNull();
    expect(m.lines[0].avg3).toBeNull();
  });

  it("includes uncategorised outflows in the average totals", () => {
    const m = run([tx({ amount: -40, date: "2026-11-02", categoryId: null }), tx({ amount: -20, date: "2026-11-03" })]);
    expect(m.totalAvg3).toBeCloseTo(60);
    expect(m.lines.find((l) => l.categoryId === "courses")?.avg3).toBeCloseTo(20);
  });

  it("windows cross the year boundary", () => {
    const m = budgetMonth({ month: "2027-01", transactions: [tx({ amount: -90, date: "2026-12-20" })], accounts: [perso], categories, totalTarget: null, lookup });
    expect(m.totalAvg3).toBeCloseTo(90);
    expect(m.total).toBe(0);
  });
});
