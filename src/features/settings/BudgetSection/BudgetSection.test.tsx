import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { BudgetSection } from "./BudgetSection";

describe("BudgetSection", () => {
  it("links the three Budget screens", () => {
    render(<MemoryRouter><BudgetSection /></MemoryRouter>);
    expect(screen.getByRole("region", { name: "Budget" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Budget du mois" })).toHaveAttribute("href", "/budget");
    expect(screen.getByRole("link", { name: "Catégories et règles" })).toHaveAttribute("href", "/budget/categories");
    expect(screen.getByRole("link", { name: "Dettes" })).toHaveAttribute("href", "/budget/dettes");
  });
});
