import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RepaymentSuggestions } from "./RepaymentSuggestions";

const suggestion = { id: "debt:t1", debtId: "d", transactionId: "t1", date: "2026-12-05", amount: 150, score: 3 };

describe("RepaymentSuggestions", () => {
  it("confirms a suggestion with a descriptive name", async () => {
    const onConfirm = vi.fn();
    render(<RepaymentSuggestions items={[{ suggestion, label: "Prêt Banque Exemple" }]} onConfirm={onConfirm} />);
    const item = screen.getByTestId("repayment-suggestion");
    expect(item).toHaveTextContent("Prêt Banque Exemple");
    expect(item.textContent).toMatch(/150,00\s€/);
    await userEvent.click(screen.getByRole("button", { name: "Confirmer le remboursement Prêt Banque Exemple" }));
    expect(onConfirm).toHaveBeenCalledWith(suggestion);
  });

  it("renders nothing without suggestions", () => {
    const { container } = render(<RepaymentSuggestions items={[]} onConfirm={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });
});
