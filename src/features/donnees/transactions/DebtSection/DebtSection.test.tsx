import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DebtSection } from "./DebtSection";

describe("DebtSection", () => {
  it("asks about the repayment and confirms it", async () => {
    const onConfirm = vi.fn();
    render(<DebtSection creditor="Banque Exemple" onConfirm={onConfirm} />);
    expect(screen.getByRole("region", { name: "Dette" })).toBeInTheDocument();
    expect(screen.getByText("Remboursement de Banque Exemple ?")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Compter comme remboursement" }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });
  it("disables the button while busy", () => {
    render(<DebtSection creditor="Banque Exemple" busy onConfirm={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Compter comme remboursement" })).toBeDisabled();
  });
});
