import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useStatementsStore } from "../../../../data/statements";
import { account, balance, statement } from "../../../../data/statements/testing/statementsFixtures";
import { seedStatements } from "../../testing/seedStatements";
import { AccountsScreen } from "./AccountsScreen";

const renderScreen = () => render(<MemoryRouter><AccountsScreen /></MemoryRouter>);

beforeEach(() => seedStatements());

describe("AccountsScreen", () => {
  it("shows an empty state that points to the import", () => {
    renderScreen();
    expect(screen.getByRole("link", { name: "Importer un relevé" })).toHaveAttribute("href", "/donnees/import");
    expect(screen.queryByTestId("account-row")).not.toBeInTheDocument();
  });

  it("lists accounts with balance in the account currency and the last statement date", () => {
    seedStatements({
      accounts: [account(), account({ id: "a2", label: "Compte sans relevé", bank: "LCL", scope: "perso" })],
      statements: [statement()],
      balances: [balance()],
    });
    renderScreen();
    const rows = screen.getAllByTestId("account-row");
    expect(rows).toHaveLength(2);
    expect(within(rows[0]).getByTestId("account-balance").textContent).toMatch(/1\s987,50\s€/);
    expect(rows[0].textContent).toContain("Dernier relevé : 30 nov. 2026");
    expect(rows[1].textContent).toContain("Aucun relevé importé");
  });

  it("adds an account from the drawer", async () => {
    renderScreen();
    await userEvent.click(screen.getByRole("button", { name: "Ajouter un compte" }));
    const dialog = screen.getByRole("dialog");
    await userEvent.type(within(dialog).getByLabelText("Banque"), "Wise");
    await userEvent.type(within(dialog).getByLabelText("Nom du compte"), "Wise EUR");
    await userEvent.selectOptions(within(dialog).getByLabelText("Usage"), "Pro");
    await userEvent.click(within(dialog).getByRole("button", { name: "Enregistrer" }));
    expect(useStatementsStore.getState().saveAccount).toHaveBeenCalledWith(expect.objectContaining({ bank: "Wise", label: "Wise EUR", scope: "pro" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("edits and deletes an account, and explains a refused deletion", async () => {
    seedStatements({ accounts: [account()] }, { removeAccount: vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true) });
    renderScreen();
    await userEvent.click(screen.getByTestId("account-row"));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByLabelText("Nom du compte")).toHaveValue("Wise EUR");
    await userEvent.click(within(dialog).getByRole("button", { name: "Supprimer le compte" }));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("Ce compte contient des transactions");
    await userEvent.click(within(dialog).getByRole("button", { name: "Supprimer le compte" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(useStatementsStore.getState().removeAccount).toHaveBeenCalledWith("a1");
  });
});
