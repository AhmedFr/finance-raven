import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { makeTransaction } from "../../../../domain/statements/statements.fixtures";
import { ExpenseLinkSuggestions } from "./ExpenseLinkSuggestions";

const tx = makeTransaction({ id: "t1", rawLabel: "SPOTIFY", counterparty: "Spotify", amount: -11.99, date: "2026-12-04" });
const s = { id: "subscription:t1:s1", kind: "subscription" as const, transactionId: "t1", targetId: "s1", targetLabel: "Spotify", month: "2026-12", score: 2 };

describe("ExpenseLinkSuggestions", () => {
  it("lists the suggestions under the section heading and confirms one", async () => {
    const onConfirm = vi.fn();
    render(<ExpenseLinkSuggestions suggestions={[s]} transactions={[tx]} monthText="décembre 2026" confirmingId={null} onConfirm={onConfirm} />);
    expect(screen.getByRole("heading", { name: "Rapprochements Dépenses" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Confirmer le rapprochement avec Spotify" }));
    expect(onConfirm).toHaveBeenCalledWith(s);
  });

  it("renders nothing without suggestions", () => {
    render(<ExpenseLinkSuggestions suggestions={[]} transactions={[tx]} monthText="décembre 2026" confirmingId={null} onConfirm={() => {}} />);
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });
});
