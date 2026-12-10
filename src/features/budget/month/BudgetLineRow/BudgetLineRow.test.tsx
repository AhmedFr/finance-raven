import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeLine } from "../budgetMonth.fixtures";
import { BudgetLineRow } from "./BudgetLineRow";

describe("BudgetLineRow", () => {
  it("is named after the category and shows actual, target and bar", () => {
    render(<BudgetLineRow line={makeLine({ avg3: 50, avg12: 40 })} />);
    const row = screen.getByRole("article", { name: "Courses" });
    expect(row).toHaveTextContent("60,80");
    expect(row).toHaveTextContent("Objectif 300,00");
    expect(row).toHaveTextContent("Moyenne 3 mois 50,00");
    expect(row).toHaveTextContent("Moyenne 12 mois 40,00");
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "20");
  });

  it("has no bar without target", () => {
    render(<BudgetLineRow line={makeLine({ target: null })} />);
    expect(screen.queryByRole("meter")).not.toBeInTheDocument();
  });

  it("caps the bar at 100 when over target", () => {
    render(<BudgetLineRow line={makeLine({ actual: 450 })} />);
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "100");
  });
});
