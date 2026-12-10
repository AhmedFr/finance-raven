import { describe, expect, it } from "vitest";
import { FX, makePrice, makePurchase, makeSub } from "./expenses.fixtures";
import { expensesKpis } from "./kpis";

const TODAY = "2026-06-10";

const data = {
  purchases: [
    makePurchase({ id: "a", date: "2026-06-02", amount: 100 }),
    makePurchase({ id: "b", date: "2026-05-30", amount: 900 }),
    makePurchase({ id: "c", date: "2026-06-05", amount: 40, currency: "USD", scope: "perso" }),
  ],
  subscriptions: [
    makeSub({
      id: "s1",
      prices: [makePrice({ id: "a", from: "2026-01-01", amount: 10 }), makePrice({ id: "b", from: "2026-07-01", amount: 20 })],
    }),
    makeSub({ id: "s2", label: "Musique", scope: "perso", prices: [makePrice({ amount: 5 })], endDate: "2026-06-30" }),
  ],
};

describe("expensesKpis", () => {
  it("computes everything for tout with a change next month", () => {
    const kpis = expensesKpis(data, TODAY, FX, "tout");
    expect(kpis.spentThisMonth).toBe(100 + 20 + 10 + 5);
    expect(kpis.monthlyNow).toBe(15);
    expect(kpis.next?.change.date).toBe("2026-06-30");
    expect(kpis.next?.monthlyAfter).toBe(20);
  });

  it("filters by scope first", () => {
    const pro = expensesKpis(data, TODAY, FX, "pro");
    expect(pro.spentThisMonth).toBe(110);
    expect(pro.monthlyNow).toBe(10);
    expect(pro.next?.change).toMatchObject({ kind: "price", effectiveDate: "2026-07-01" });
    expect(pro.next?.monthlyAfter).toBe(20);
    const perso = expensesKpis(data, TODAY, FX, "perso");
    expect(perso.spentThisMonth).toBe(25);
    expect(perso.next?.monthlyAfter).toBe(0);
  });

  it("returns null next when nothing is scheduled", () => {
    const kpis = expensesKpis({ purchases: [], subscriptions: [makeSub()] }, TODAY, FX, "tout");
    expect(kpis).toEqual({ spentThisMonth: 10, monthlyNow: 10, next: null });
  });
});
