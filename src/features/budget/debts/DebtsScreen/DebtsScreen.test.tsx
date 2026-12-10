import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { confirmRepayment, useRepaymentSuggestions } from "../../../../data/budget";
import { defaultBudget } from "../../../../domain/budget";
import { useAppStore } from "../../../../store/appStore";
import { transaction } from "../../../../data/statements/testing/statementsFixtures";
import { seedStatements } from "../../../donnees/testing/seedStatements";
import { DebtsScreen } from "./DebtsScreen";

vi.mock("../../../../data/budget", () => ({ useRepaymentSuggestions: vi.fn(), confirmRepayment: vi.fn() }));

const debt = {
  id: "d", creditor: "Banque Exemple", amount: 3000, startDate: "2026-01-01", schedule: { monthlyAmount: 150, firstDueDate: "2026-01-05" },
  repayments: [{ id: "r1", date: "2026-01-05", amount: 150, transactionId: null }],
};

beforeEach(() => {
  vi.clearAllMocks();
  seedStatements({ transactions: [transaction({ id: "t1", rawLabel: "Prêt Banque Exemple", counterparty: null, amount: -150, date: "2026-12-05" })] });
  vi.mocked(useRepaymentSuggestions).mockReturnValue([]);
  useAppStore.setState({ budget: { ...defaultBudget(), debts: [debt] }, addRepayment: vi.fn().mockReturnValue({ id: "r2" }), removeRepayment: vi.fn(), addDebt: vi.fn() });
});

describe("DebtsScreen", () => {
  it("shows an empty state", () => {
    useAppStore.setState({ budget: defaultBudget() });
    render(<DebtsScreen />);
    expect(screen.getByRole("heading", { level: 1, name: "Dettes" })).toBeInTheDocument();
    expect(screen.getByText("Aucune dette enregistrée.")).toBeInTheDocument();
  });

  it("renders a card with remaining and adds a manual repayment", async () => {
    render(<DebtsScreen />);
    const card = screen.getByTestId("debt-card");
    expect(within(card).getByTestId("debt-remaining").textContent).toMatch(/Reste 2\s850,00\s€/);
    await userEvent.type(within(card).getByLabelText("Montant (€)"), "100");
    await userEvent.click(within(card).getByRole("button", { name: "Ajouter" }));
    expect(useAppStore.getState().addRepayment).toHaveBeenCalledWith("d", expect.objectContaining({ amount: 100, transactionId: null }));
    expect(await screen.findByRole("status")).toHaveTextContent("Remboursement enregistré");
  });

  it("confirms a suggestion attached to its debt", async () => {
    const suggestion = { id: "debt:t1", debtId: "d", transactionId: "t1", date: "2026-12-05", amount: 150, score: 3 };
    vi.mocked(useRepaymentSuggestions).mockReturnValue([suggestion]);
    vi.mocked(confirmRepayment).mockResolvedValue(undefined);
    render(<DebtsScreen />);
    await userEvent.click(screen.getByRole("button", { name: "Confirmer le remboursement Prêt Banque Exemple" }));
    expect(confirmRepayment).toHaveBeenCalledWith(suggestion);
    expect(await screen.findByRole("status")).toHaveTextContent("Remboursement enregistré");
  });

  it("opens the add drawer", async () => {
    render(<DebtsScreen />);
    await userEvent.click(screen.getByRole("button", { name: "Ajouter une dette" }));
    expect(screen.getByRole("dialog", { name: "Dette" })).toBeInTheDocument();
  });
});
