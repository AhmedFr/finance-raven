import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ExpensesKpis } from "../../../domain/expenses/expenses.types";
import { ExpenseKpis } from "./ExpenseKpis";

const base: ExpensesKpis = { spentThisMonth: 1234, monthlyNow: 10, next: null };

describe("ExpenseKpis", () => {
  it("shows the month spend and the monthly subscriptions", () => {
    render(<ExpenseKpis kpis={base} />);
    const spent = within(screen.getByTestId("kpi-spent-month"));
    expect(spent.getByText("Dépensé ce mois-ci")).toBeInTheDocument();
    expect(spent.getByText(/1\s234\s€/)).toBeInTheDocument();
    const now = within(screen.getByTestId("kpi-subs-now"));
    expect(now.getByText("Abonnements par mois")).toBeInTheDocument();
    expect(now.getByText(/10\s€/)).toBeInTheDocument();
  });
  it("says when nothing changes", () => {
    render(<ExpenseKpis kpis={base} />);
    const next = within(screen.getByTestId("kpi-subs-next"));
    expect(next.getByText("Abonnements à venir")).toBeInTheDocument();
    expect(next.getByText("Aucun changement prévu")).toBeInTheDocument();
  });
  it("shows the monthly total after the next change", () => {
    const price = { id: "b", from: "2026-07-01", amount: 20, currency: "EUR" as const, period: "mensuel" as const, planLabel: null };
    const kpis: ExpensesKpis = {
      ...base,
      next: { monthlyAfter: 20, change: { kind: "price", subscriptionId: "s", label: "Stockage", date: "2026-07-01", effectiveDate: "2026-07-01", previous: null, next: price } },
    };
    render(<ExpenseKpis kpis={kpis} />);
    const next = within(screen.getByTestId("kpi-subs-next"));
    expect(next.getByText("Après le 1 juil. 2026")).toBeInTheDocument();
    expect(next.getByText(/20\s€/)).toBeInTheDocument();
  });
});
