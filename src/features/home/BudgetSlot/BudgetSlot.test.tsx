import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { makeBudgetMonth } from "../../budget/month/budgetMonth.fixtures";

vi.mock("../../../data/budget", () => ({
  useBudgetView: () => ({ status: "ready", hasAccounts: true, unlinked: [], autoShare: null, budget: makeBudgetMonth({ total: 100, totalTarget: 400 }) }),
}));

import { BudgetSlot } from "./BudgetSlot";

describe("BudgetSlot", () => {
  it("renders the budget card with a link to the budget page", () => {
    render(<MemoryRouter><BudgetSlot /></MemoryRouter>);
    expect(screen.getByRole("region", { name: "Budget" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voir le budget" })).toHaveAttribute("href", "/budget");
  });
});
