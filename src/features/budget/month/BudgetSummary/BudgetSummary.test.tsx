import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeBudgetMonth } from "../budgetMonth.fixtures";
import { BudgetSummary } from "./BudgetSummary";

describe("BudgetSummary", () => {
  it("shows spent, target, gauge and averages", () => {
    render(<BudgetSummary budget={makeBudgetMonth({ total: 120.5, totalTarget: 200, totalAvg3: 100, totalAvg12: null })} />);
    const box = screen.getByTestId("budget-total");
    expect(box).toHaveTextContent("Dépensé");
    expect(box).toHaveTextContent("120,50");
    expect(box).toHaveTextContent("200,00");
    expect(box).toHaveTextContent("Moyenne 3 mois");
    expect(box).toHaveTextContent("100,00");
    expect(box).toHaveTextContent("Pas de donnée");
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "60");
  });

  it("says when there is no target and hides the gauge", () => {
    render(<BudgetSummary budget={makeBudgetMonth({ total: 10, totalTarget: null })} />);
    expect(screen.getByText("Pas d'objectif")).toBeInTheDocument();
    expect(screen.queryByRole("meter")).not.toBeInTheDocument();
  });

  it("warns about amounts without rate", () => {
    render(<BudgetSummary budget={makeBudgetMonth({ unconverted: 2 })} />);
    expect(screen.getByText(/2 transactions sans taux/)).toBeInTheDocument();
  });
});
