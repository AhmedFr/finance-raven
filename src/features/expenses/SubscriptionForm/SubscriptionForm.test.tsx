import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Subscription } from "../../../domain/expenses/expenses.types";
import { SubscriptionForm } from "./SubscriptionForm";

const existing: Subscription = {
  id: "s1", label: "Stockage", scope: "pro", categoryId: "autre", endDate: null,
  prices: [
    { id: "p1", from: "2025-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: null },
    { id: "p2", from: "2026-11-01", amount: 20, currency: "EUR", period: "mensuel", planLabel: "2 To" },
  ],
};
const noop = () => undefined;

describe("SubscriptionForm", () => {
  it("shows the first price fields when new", async () => {
    const onSubmit = vi.fn();
    render(<SubscriptionForm initial={null} today="2026-10-09" onSubmit={onSubmit} onRemovePrice={noop} onCancel={noop} />);
    expect(screen.getByLabelText("Date de début")).toHaveValue("2026-10-09");
    expect(screen.getByLabelText("Usage")).toHaveValue("pro");
    await userEvent.type(screen.getByLabelText("Nom de l'abonnement"), "Cloud");
    await userEvent.type(screen.getByLabelText("Montant"), "12");
    await userEvent.selectOptions(screen.getByLabelText("Période"), "annuel");
    await userEvent.click(screen.getByRole("button", { name: "Ajouter" }));
    expect(onSubmit).toHaveBeenCalledWith({
      label: "Cloud", scope: "pro", categoryId: "autre",
      price: { from: "2026-10-09", amount: 12, currency: "EUR", period: "annuel", planLabel: null },
    });
  });
  it("shows validation errors", async () => {
    render(<SubscriptionForm initial={null} today="2026-10-09" onSubmit={noop} onRemovePrice={noop} onCancel={noop} />);
    await userEvent.click(screen.getByRole("button", { name: "Ajouter" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Donne un nom à l'abonnement.");
  });
  it("shows the price history instead of price fields when editing", async () => {
    const onRemovePrice = vi.fn();
    render(<SubscriptionForm initial={existing} today="2026-10-09" onSubmit={noop} onRemovePrice={onRemovePrice} onCancel={noop} />);
    expect(screen.queryByLabelText("Montant")).toBeNull();
    expect(screen.getByRole("list", { name: "Historique des tarifs" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Supprimer le tarif du 1 nov. 2026" }));
    expect(onRemovePrice).toHaveBeenCalledWith("p2");
    expect(screen.getByRole("button", { name: "Enregistrer" })).toBeInTheDocument();
  });
});
