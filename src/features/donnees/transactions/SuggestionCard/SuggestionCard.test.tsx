import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TRANSACTION_FIXTURE } from "../TransactionRow/TransactionRow.fixtures";
import { SuggestionCard } from "./SuggestionCard";
import { ENTRY_FIXTURE, RECEIPT_FIXTURE, TAX_FIXTURE } from "./SuggestionCard.fixtures";

describe("SuggestionCard", () => {
  it("describes a receipt match and confirms it", async () => {
    const onConfirm = vi.fn();
    render(<SuggestionCard suggestion={RECEIPT_FIXTURE} transaction={TRANSACTION_FIXTURE} entry={ENTRY_FIXTURE} onConfirm={onConfirm} />);
    const card = screen.getByTestId("suggestion");
    expect(card.textContent).toContain("Encaissement prévu : Mission novembre");
    expect(card.textContent).toMatch(/3\s000,00\s€/);
    await userEvent.click(screen.getByRole("button", { name: "Confirmer" }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });
  it("shows the tax payment label and can be disabled", () => {
    render(<SuggestionCard suggestion={TAX_FIXTURE} transaction={{ ...TRANSACTION_FIXTURE, amount: -1234 }} entry={null} busy onConfirm={vi.fn()} />);
    expect(screen.getByTestId("suggestion").textContent).toContain("Paiement URSSAF, période oct. 2026");
    expect(screen.getByRole("button", { name: "Confirmer" })).toBeDisabled();
  });
  it("keeps the button name and describes it with the suggestion title", () => {
    render(<SuggestionCard suggestion={RECEIPT_FIXTURE} transaction={TRANSACTION_FIXTURE} entry={ENTRY_FIXTURE} onConfirm={vi.fn()} />);
    const button = screen.getByRole("button", { name: /^Confirmer$/ });
    expect(button).toHaveAccessibleDescription("Encaissement prévu : Mission novembre");
  });
});
