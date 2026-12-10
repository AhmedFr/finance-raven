import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";

vi.mock("../month/BudgetMonthScreen", () => ({ BudgetMonthScreen: () => <p>ecran mois</p> }));
vi.mock("../categories/CategoriesScreen", () => ({ CategoriesScreen: () => <p>ecran categories</p> }));
vi.mock("../debts/DebtsScreen", () => ({ DebtsScreen: () => <p>ecran dettes</p> }));

import { BudgetRoutes } from "./BudgetRoutes";

function renderAt(path: string) {
  return render(<MemoryRouter initialEntries={[path]}><BudgetRoutes /></MemoryRouter>);
}

describe("BudgetRoutes", () => {
  it("shows the month screen on the index with the sub navigation", () => {
    renderAt("/");
    expect(screen.getByText("ecran mois")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Sections Budget" })).toBeInTheDocument();
  });

  it("routes categories and debts", () => {
    renderAt("/categories");
    expect(screen.getByText("ecran categories")).toBeInTheDocument();
  });

  it("routes debts", () => {
    renderAt("/dettes");
    expect(screen.getByText("ecran dettes")).toBeInTheDocument();
  });

  it("redirects unknown paths to the month screen", () => {
    render(<MemoryRouter initialEntries={["/budget/inconnu"]}><Routes><Route path="budget/*" element={<BudgetRoutes />} /></Routes></MemoryRouter>);
    expect(screen.getByText("ecran mois")).toBeInTheDocument();
  });
});
