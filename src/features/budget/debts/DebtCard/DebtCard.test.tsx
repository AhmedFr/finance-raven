import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DebtCard } from "./DebtCard";

const debt = {
  id: "d", creditor: "Banque Exemple", amount: 3000, startDate: "2026-01-01", schedule: { monthlyAmount: 150, firstDueDate: "2026-01-05" },
  repayments: [{ id: "r1", date: "2026-01-05", amount: 150, transactionId: null }],
};
const summary = { debtId: "d", repaid: 150, remaining: 2850, progress: 0.05, pace: 50, projectedEnd: "2030-06", settled: false };
const base = { debt, summary, suggestions: [], today: "2026-12-15", onEdit: vi.fn(), onAddRepayment: vi.fn(), onRemoveRepayment: vi.fn(), onConfirmSuggestion: vi.fn() };

describe("DebtCard", () => {
  it("shows remaining, progress and projection", () => {
    render(<DebtCard {...base} />);
    const card = screen.getByRole("article", { name: "Banque Exemple" });
    expect(within(card).getByTestId("debt-remaining").textContent).toMatch(/Reste 2\s850,00\s€/);
    expect(within(card).getByRole("progressbar")).toHaveAttribute("aria-valuenow", "5");
    expect(within(card).getByTestId("debt-projection")).toHaveTextContent("Fin prévue : juin 2030");
  });

  it("covers the unknown pace and settled states", () => {
    const { rerender } = render(<DebtCard {...base} summary={{ ...summary, projectedEnd: null, pace: null }} />);
    expect(screen.getByTestId("debt-projection")).toHaveTextContent("Rythme inconnu");
    rerender(<DebtCard {...base} summary={{ ...summary, remaining: 0, progress: 1, settled: true }} />);
    expect(screen.getByTestId("debt-projection")).toHaveTextContent("Remboursée");
  });

  it("adds, removes and confirms repayments", async () => {
    const suggestion = { id: "debt:t1", debtId: "d", transactionId: "t1", date: "2026-12-05", amount: 150, score: 3 };
    const b = { ...base, suggestions: [{ suggestion, label: "Prêt Banque Exemple" }], onAddRepayment: vi.fn(), onRemoveRepayment: vi.fn(), onConfirmSuggestion: vi.fn() };
    render(<DebtCard {...b} />);
    await userEvent.type(screen.getByLabelText("Montant (€)"), "100");
    await userEvent.click(screen.getByRole("button", { name: "Ajouter" }));
    expect(b.onAddRepayment).toHaveBeenCalledWith({ date: "2026-12-15", amount: 100, transactionId: null });
    await userEvent.click(screen.getByRole("button", { name: "Supprimer le remboursement du 5 janv. 2026" }));
    expect(b.onRemoveRepayment).toHaveBeenCalledWith("r1");
    await userEvent.click(screen.getByRole("button", { name: "Confirmer le remboursement Prêt Banque Exemple" }));
    expect(b.onConfirmSuggestion).toHaveBeenCalledWith(suggestion);
  });
});
