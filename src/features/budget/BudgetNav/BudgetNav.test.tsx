import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { BudgetNav } from "./BudgetNav";

describe("BudgetNav", () => {
  it("links the three sections and marks the current one", () => {
    render(<MemoryRouter initialEntries={["/budget/categories"]}><BudgetNav /></MemoryRouter>);
    expect(screen.getByRole("navigation", { name: "Sections Budget" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Mois" })).toHaveAttribute("href", "/budget");
    expect(screen.getByRole("link", { name: "Mois" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Catégories" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Dettes" })).toHaveAttribute("href", "/budget/dettes");
  });

  it("marks Mois on the index route", () => {
    render(<MemoryRouter initialEntries={["/budget"]}><BudgetNav /></MemoryRouter>);
    expect(screen.getByRole("link", { name: "Mois" })).toHaveAttribute("aria-current", "page");
  });
});
