import { describe, expect, it } from "vitest";
import type { ExpensesData } from "../expenses/expenses.types";
import { makeProfile } from "../testing/fixtures";
import { proExpenseRows } from "./proExpenseRows";

const fx = makeProfile().fxToEur;

const data: ExpensesData = {
  purchases: [
    { id: "a", date: "2027-02-01", label: "Écran", amount: 200, currency: "EUR", scope: "pro", categoryId: "materiel", notes: "" },
    { id: "b", date: "2026-11-05", label: "Livre", amount: 10, currency: "GBP", scope: "pro", categoryId: "formation", notes: "" },
    { id: "c", date: "2026-11-06", label: "Jeu", amount: 60, currency: "EUR", scope: "perso", categoryId: "loisirs", notes: "" },
  ],
  subscriptions: [
    { id: "s", label: "Stockage", scope: "pro", categoryId: "logiciels-services", endDate: "2026-12-31", prices: [{ id: "p", from: "2026-07-01", amount: 12, currency: "EUR", period: "mensuel", planLabel: null }] },
    { id: "t", label: "Streaming", scope: "perso", categoryId: "loisirs", endDate: null, prices: [{ id: "q", from: "2026-01-01", amount: 9, currency: "EUR", period: "mensuel", planLabel: null }] },
  ],
};

describe("proExpenseRows", () => {
  it("returns purchases sorted by date with currency and EUR amounts", () => {
    const rows = proExpenseRows({ purchases: data.purchases, subscriptions: [] }, [2026, 2027], 2026, fx);
    expect(rows).toEqual([
      [2026, "Achat", "2026-11-05", "Livre", "Formation", 10, "GBP", 10 * fx.GBP],
      [2027, "Achat", "2027-02-01", "Écran", "Matériel", 200, "EUR", 200],
    ]);
  });

  it("adds one subscription row per year with a cost and skips empty years", () => {
    const rows = proExpenseRows({ purchases: [], subscriptions: data.subscriptions }, [2025, 2026, 2027], 2027, fx);
    expect(rows).toEqual([[2026, "Abonnement", null, "Stockage", "Logiciels et services", null, null, 72]]);
  });

  it("sorts by year, then purchases before subscriptions, then date and label", () => {
    const rows = proExpenseRows(data, [2026, 2027], 2027, fx);
    expect(rows.map((r) => [r[0], r[1], r[3]])).toEqual([
      [2026, "Achat", "Livre"],
      [2026, "Abonnement", "Stockage"],
      [2027, "Achat", "Écran"],
    ]);
  });

  it("keeps purchases only for the given years", () => {
    const rows = proExpenseRows(data, [2026], 2026, fx);
    expect(rows.map((r) => r[3])).toEqual(["Livre", "Stockage"]);
  });

  it("labels subscription rows after the current year as projection", () => {
    const subs = { purchases: [], subscriptions: data.subscriptions.map((s) => ({ ...s, endDate: "2027-12-31" })) };
    const rows = proExpenseRows(subs, [2026, 2027], 2026, fx);
    expect(rows.map((r) => [r[0], r[1]])).toEqual([[2026, "Abonnement"], [2027, "Abonnement (projection)"]]);
  });

  it("returns nothing without pro expenses", () => {
    expect(proExpenseRows({ purchases: [], subscriptions: [] }, [2026], 2026, fx)).toEqual([]);
  });
});
