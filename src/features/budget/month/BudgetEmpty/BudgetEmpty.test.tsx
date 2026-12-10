import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { BudgetEmpty } from "./BudgetEmpty";

describe("BudgetEmpty", () => {
  it("invites to import a statement", () => {
    render(<MemoryRouter><BudgetEmpty /></MemoryRouter>);
    expect(screen.getByText("Importe un relevé pour suivre ton budget.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Importer un relevé" })).toHaveAttribute("href", "/donnees/import");
  });
});
