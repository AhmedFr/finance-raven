import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { BudgetHomeCardView } from "./BudgetHomeCardView";

function renderView(props: Partial<Parameters<typeof BudgetHomeCardView>[0]> = {}) {
  return render(<MemoryRouter><BudgetHomeCardView total={420.3} target={900} toClassify={3} hasAccounts {...props} /></MemoryRouter>);
}

describe("BudgetHomeCardView", () => {
  it("shows spent against target, the queue size and the link", () => {
    renderView();
    const card = screen.getByRole("region", { name: "Budget" });
    expect(card).toHaveTextContent("420,30");
    expect(card).toHaveTextContent("dépensés sur 900,00");
    expect(card).toHaveTextContent("3 transactions à classer");
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "47");
    expect(screen.getByRole("link", { name: "Voir le budget" })).toHaveAttribute("href", "/budget");
  });

  it("handles a month without target", () => {
    renderView({ target: null, toClassify: 1 });
    expect(screen.getByText(/pas d'objectif/)).toBeInTheDocument();
    expect(screen.getByText("1 transaction à classer")).toBeInTheDocument();
    expect(screen.queryByRole("meter")).not.toBeInTheDocument();
  });

  it("invites to import without account", () => {
    renderView({ hasAccounts: false });
    expect(screen.getByText("Importe un relevé pour suivre ton budget.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voir le budget" })).toBeInTheDocument();
  });
});
