import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { makeTransaction } from "../../../../domain/statements/statements.fixtures";
import { ExpenseLinkCard } from "./ExpenseLinkCard";

const tx = makeTransaction({ id: "t1", rawLabel: "SPOTIFY", counterparty: "Spotify", amount: -11.99, date: "2026-12-04" });
const subscription = { id: "subscription:t1:s1", kind: "subscription" as const, transactionId: "t1", targetId: "s1", targetLabel: "Spotify", month: "2026-12", score: 2 };

describe("ExpenseLinkCard", () => {
  it("describes the subscription and confirms with a named button", async () => {
    const onConfirm = vi.fn();
    render(<ExpenseLinkCard suggestion={subscription} transaction={tx} monthText="décembre 2026" onConfirm={onConfirm} />);
    const card = screen.getByTestId("expense-link-suggestion");
    expect(card).toHaveTextContent("Spotify");
    expect(card).toHaveTextContent("11,99");
    expect(card).toHaveTextContent("Abonnement Spotify (décembre 2026)");
    await userEvent.click(screen.getByRole("button", { name: "Confirmer le rapprochement avec Spotify" }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it("describes a purchase", () => {
    render(<ExpenseLinkCard suggestion={{ ...subscription, kind: "purchase", targetLabel: "Casque" }} transaction={tx} monthText="décembre 2026" onConfirm={() => {}} />);
    expect(screen.getByText("Achat Casque")).toBeInTheDocument();
  });
});
