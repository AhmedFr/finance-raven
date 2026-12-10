import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Account } from "../../../../domain/statements/statements.types";
import { AccountRow } from "./AccountRow";

const account: Account = { id: "a", bank: "Wise", label: "Wise EUR", currency: "EUR", scope: "pro", kind: "courant", openingBalance: null };

describe("AccountRow", () => {
  it("shows label, bank, usage, balance and last statement date", async () => {
    const onOpen = vi.fn();
    render(<AccountRow account={account} balance={{ amount: 1987.5, date: "2026-11-25", source: "releve" }} lastStatement="2026-11-25" onOpen={onOpen} />);
    const row = screen.getByTestId("account-row");
    expect(row.textContent).toContain("Wise EUR");
    expect(row.textContent).toContain("Wise");
    expect(row.textContent).toContain("Pro");
    expect(screen.getByTestId("account-balance").textContent).toMatch(/1\s987,50\s€/);
    expect(row.textContent).toContain("Dernier relevé : 25 nov. 2026");
    await userEvent.click(row);
    expect(onOpen).toHaveBeenCalledOnce();
  });
  it("handles an account without statement or balance", () => {
    render(<AccountRow account={{ ...account, scope: "perso" }} balance={null} lastStatement={null} onOpen={vi.fn()} />);
    expect(screen.getByText("Aucun relevé importé")).toBeInTheDocument();
    expect(screen.getByTestId("account-balance")).toHaveTextContent("Solde inconnu");
  });
});
