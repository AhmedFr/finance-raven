import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RepaymentForm } from "./RepaymentForm";

describe("RepaymentForm", () => {
  it("submits a manual repayment and clears the amount", async () => {
    const onSubmit = vi.fn();
    render(<RepaymentForm defaultDate="2026-12-15" onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText("Montant (€)"), "120,5");
    await userEvent.click(screen.getByRole("button", { name: "Ajouter" }));
    expect(onSubmit).toHaveBeenCalledWith({ date: "2026-12-15", amount: 120.5, transactionId: null });
    expect(screen.getByLabelText("Montant (€)")).toHaveValue("");
  });

  it("refuses an empty or null amount", async () => {
    const onSubmit = vi.fn();
    render(<RepaymentForm defaultDate="2026-12-15" onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole("button", { name: "Ajouter" }));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
