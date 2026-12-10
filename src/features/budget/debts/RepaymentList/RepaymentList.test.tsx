import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RepaymentList } from "./RepaymentList";

const repayments = [
  { id: "a", date: "2026-01-05", amount: 150, transactionId: null },
  { id: "b", date: "2026-02-05", amount: 150, transactionId: "t" },
];

describe("RepaymentList", () => {
  it("lists newest first and removes by date", async () => {
    const onRemove = vi.fn();
    render(<RepaymentList repayments={repayments} onRemove={onRemove} />);
    const rows = screen.getAllByTestId("repayment-row");
    expect(rows[0]).toHaveTextContent("5 févr. 2026");
    await userEvent.click(screen.getByRole("button", { name: "Supprimer le remboursement du 5 janv. 2026" }));
    expect(onRemove).toHaveBeenCalledWith("a");
  });

  it("shows an empty hint", () => {
    render(<RepaymentList repayments={[]} onRemove={() => {}} />);
    expect(screen.getByText("Aucun remboursement enregistré.")).toBeInTheDocument();
  });
});
