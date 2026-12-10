import { describe, expect, it } from "vitest";
import { FX, makePurchase } from "./expenses.fixtures";
import { purchaseEur, purchasesByMonth, purchasesTotalForYear } from "./purchases";

describe("purchases", () => {
  it("converts to EUR", () => {
    expect(purchaseEur(makePurchase({ amount: 100, currency: "USD" }), FX)).toBe(50);
    expect(purchaseEur(makePurchase({ amount: 100 }), FX)).toBe(100);
  });

  it("groups by month of the year", () => {
    const list = [
      makePurchase({ date: "2026-03-10", amount: 100 }),
      makePurchase({ id: "a2", date: "2026-03-31", amount: 50, currency: "USD" }),
      makePurchase({ id: "a3", date: "2026-12-01", amount: 7 }),
      makePurchase({ id: "a4", date: "2025-03-10", amount: 999 }),
    ];
    const months = purchasesByMonth(list, 2026, FX);
    expect(months).toHaveLength(12);
    expect(months[2]).toBe(125);
    expect(months[11]).toBe(7);
    expect(months[0]).toBe(0);
  });

  it("totals a year", () => {
    const list = [makePurchase({ amount: 100 }), makePurchase({ id: "a2", date: "2025-01-01", amount: 5 })];
    expect(purchasesTotalForYear(list, 2026, FX)).toBe(100);
    expect(purchasesTotalForYear(list, 2025, FX)).toBe(5);
  });
});
