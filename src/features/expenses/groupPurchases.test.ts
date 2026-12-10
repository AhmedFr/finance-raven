import { describe, expect, it } from "vitest";
import type { Purchase } from "../../domain/expenses/expenses.types";
import { groupPurchasesByMonth } from "./groupPurchases";

const fx = { USD: 0.5, GBP: 1, CHF: 1 };
const purchase = (id: string, date: string, amount: number, currency: Purchase["currency"] = "EUR"): Purchase => ({
  id, date, label: id, amount, currency, scope: "pro", categoryId: "autre", notes: "",
});

describe("groupPurchasesByMonth", () => {
  it("returns nothing for no purchases", () => {
    expect(groupPurchasesByMonth([], fx)).toEqual([]);
  });
  it("orders months newest first across years and purchases newest first inside a month", () => {
    const groups = groupPurchasesByMonth([
      purchase("a", "2025-12-30", 10),
      purchase("b", "2026-02-03", 20),
      purchase("c", "2026-02-20", 30),
    ], fx);
    expect(groups.map((g) => g.label)).toEqual(["févr. 2026", "déc. 2025"]);
    expect(groups[0].purchases.map((p) => p.id)).toEqual(["c", "b"]);
  });
  it("totals each month in EUR", () => {
    const [g] = groupPurchasesByMonth([purchase("a", "2026-02-03", 100), purchase("b", "2026-02-04", 100, "USD")], fx);
    expect(g.total).toBe(150);
  });
  it("does not mutate its input", () => {
    const input = [purchase("a", "2026-01-01", 1), purchase("b", "2026-03-01", 1)];
    groupPurchasesByMonth(input, fx);
    expect(input.map((p) => p.id)).toEqual(["a", "b"]);
  });
});
