import { describe, expect, it } from "vitest";
import { FX, makePrice, makePurchase, makeSub } from "./expenses.fixtures";
import { proExpensesForYear } from "./proExpenses";

const data = {
  purchases: [
    makePurchase({ id: "a", amount: 100 }),
    makePurchase({ id: "b", amount: 60, currency: "USD" }),
    makePurchase({ id: "c", amount: 500, scope: "perso" }),
    makePurchase({ id: "d", date: "2025-05-05", amount: 70 }),
  ],
  subscriptions: [
    makeSub({
      id: "s1",
      prices: [makePrice({ id: "a", from: "2026-01-01", amount: 10 }), makePrice({ id: "b", from: "2026-07-01", amount: 20 })],
    }),
    makeSub({ id: "s2", scope: "perso", prices: [makePrice({ amount: 99 })] }),
    makeSub({ id: "s3", prices: [makePrice({ from: "2026-01-01", amount: 120, period: "annuel" })] }),
  ],
};

describe("proExpensesForYear", () => {
  it("sums pro purchases and subscriptions for the year", () => {
    expect(proExpensesForYear(data, 2026, FX)).toEqual({ year: 2026, purchases: 130, subscriptions: 180 + 120, total: 430 });
  });

  it("handles a year without data", () => {
    expect(proExpensesForYear(data, 2024, FX)).toEqual({ year: 2024, purchases: 0, subscriptions: 0, total: 0 });
    expect(proExpensesForYear(data, 2025, FX).purchases).toBe(70);
  });
});
