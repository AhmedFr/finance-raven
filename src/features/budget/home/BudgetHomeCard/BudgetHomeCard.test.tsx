import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { makeBudgetMonth } from "../../month/budgetMonth.fixtures";
import { makeTransaction } from "../../../../domain/statements/statements.fixtures";

vi.mock("../../../../data/budget", () => ({
  useBudgetView: () => ({
    status: "ready", hasAccounts: true, unlinked: [], autoShare: null,
    budget: makeBudgetMonth({ total: 100, totalTarget: 400, uncategorized: [{ transaction: makeTransaction(), eur: -8 }] }),
  }),
}));

import { BudgetHomeCard } from "./BudgetHomeCard";

describe("BudgetHomeCard", () => {
  it("feeds the card with the current month figures", () => {
    render(<MemoryRouter><BudgetHomeCard /></MemoryRouter>);
    const card = screen.getByRole("region", { name: "Budget" });
    expect(card).toHaveTextContent("100,00");
    expect(card).toHaveTextContent("sur 400,00");
    expect(card).toHaveTextContent("1 transaction à classer");
  });
});
