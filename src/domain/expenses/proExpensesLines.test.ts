import { describe, expect, it } from "vitest";
import { makeProfile } from "../testing/fixtures";
import type { ExpensesData } from "./expenses.types";
import { proExpensesLines } from "./proExpensesLines";

const fx = makeProfile().fxToEur;

const data: ExpensesData = {
  purchases: [{ id: "a", date: "2027-02-01", label: "Écran", amount: 200, currency: "EUR", scope: "pro", categoryId: "materiel", notes: "" }],
  subscriptions: [
    { id: "s", label: "Stockage", scope: "pro", categoryId: "logiciels-services", endDate: "2027-12-31", prices: [{ id: "p", from: "2026-07-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: null }] },
  ],
};

describe("proExpensesLines", () => {
  it("returns one line per year with a total, in year order", () => {
    const lines = proExpensesLines(data, [2028, 2025, 2026, 2027], 2026, fx);
    expect(lines.map((l) => l.year)).toEqual([2026, 2027]);
  });

  it("marks only years after the current year with subscriptions as projected", () => {
    const lines = proExpensesLines(data, [2026, 2027], 2026, fx);
    expect(lines.map((l) => [l.year, l.projected])).toEqual([[2026, false], [2027, true]]);
  });

  it("does not mark a future year with purchases only", () => {
    const lines = proExpensesLines({ ...data, subscriptions: [] }, [2027], 2026, fx);
    expect(lines).toEqual([{ year: 2027, purchases: 200, subscriptions: 0, total: 200, projected: false }]);
  });

  it("never marks the current year", () => {
    expect(proExpensesLines(data, [2027], 2027, fx)[0].projected).toBe(false);
  });
});
