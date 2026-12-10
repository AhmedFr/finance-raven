import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { UnallocatedCard } from "./UnallocatedCard";

describe("UnallocatedCard", () => {
  it("shows the three figures", () => {
    render(<UnallocatedCard money={{ accountsTotal: 5000, allocated: 3000, unallocated: 2000, missingAccounts: 0 }} />);
    expect(screen.getByTestId("unallocated-amount").textContent).toMatch(/2\s000,00\s€/);
    expect(screen.getByTestId("accounts-total").textContent).toMatch(/5\s000,00\s€/);
    expect(screen.getByTestId("allocated-total").textContent).toMatch(/3\s000,00\s€/);
    expect(screen.queryByText(/sans solde/)).not.toBeInTheDocument();
  });

  it("explains a negative amount", () => {
    render(<UnallocatedCard money={{ accountsTotal: 1000, allocated: 1500, unallocated: -500, missingAccounts: 0 }} />);
    expect(screen.getByTestId("unallocated-amount").textContent).toMatch(/500,00\s€/);
    expect(screen.getByText("Tu as affecté plus que ce que tes comptes contiennent.")).toBeInTheDocument();
  });

  it("counts accounts without balance", () => {
    render(<UnallocatedCard money={{ accountsTotal: 0, allocated: 0, unallocated: 0, missingAccounts: 2 }} />);
    expect(screen.getByText("2 comptes sans solde")).toBeInTheDocument();
  });
});
