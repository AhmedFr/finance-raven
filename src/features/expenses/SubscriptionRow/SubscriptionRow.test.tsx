import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Subscription } from "../../../domain/expenses/expenses.types";
import { SubscriptionRow } from "./SubscriptionRow";
import type { SubscriptionRowProps } from "./SubscriptionRow.types";

const sub: Subscription = {
  id: "s1", label: "Stockage cloud", scope: "pro", categoryId: "logiciels-services", endDate: null,
  prices: [
    { id: "p1", from: "2025-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: "1 To" },
    { id: "p2", from: "2026-11-01", amount: 20, currency: "EUR", period: "mensuel", planLabel: "2 To" },
  ],
};
const base: SubscriptionRowProps = {
  subscription: sub, today: "2026-10-09", confirmingDelete: false,
  onEdit: vi.fn(), onChangePrice: vi.fn(), onCancelSubscription: vi.fn(), onDelete: vi.fn(), onCancelDelete: vi.fn(),
};
const renderRow = (props: Partial<SubscriptionRowProps> = {}) => render(<ul><SubscriptionRow {...base} {...props} /></ul>);

describe("SubscriptionRow", () => {
  it("shows the paid pill only when paid", () => {
    const { unmount } = renderRow();
    expect(screen.queryByTestId("subscription-paid")).toBeNull();
    unmount();
    renderRow({ paid: true });
    expect(screen.getByTestId("subscription-paid")).toHaveTextContent("Payé ce mois-ci");
  });

  it("shows price, scope, category, plan and the next change", () => {
    renderRow();
    const row = screen.getByTestId("subscription-row");
    for (const text of ["Stockage cloud", "10 € / mois", "Pro", "Logiciels et services", "1 To", "Passe à 20 € / mois le 1 nov. 2026"]) {
      expect(row).toHaveTextContent(text);
    }
  });
  it("calls the handlers from labelled buttons", async () => {
    const handlers = { onEdit: vi.fn(), onChangePrice: vi.fn(), onCancelSubscription: vi.fn(), onDelete: vi.fn() };
    renderRow(handlers);
    await userEvent.click(screen.getByRole("button", { name: "Modifier Stockage cloud" }));
    await userEvent.click(screen.getByRole("button", { name: "Changer de formule pour Stockage cloud" }));
    await userEvent.click(screen.getByRole("button", { name: "Résilier Stockage cloud" }));
    await userEvent.click(screen.getByRole("button", { name: "Supprimer Stockage cloud" }));
    for (const fn of Object.values(handlers)) expect(fn).toHaveBeenCalledTimes(1);
  });
  it("shows the end pill and hides cancel when ended", () => {
    renderRow({ subscription: { ...sub, endDate: "2026-09-30" } });
    expect(screen.getByText("Terminé le 30 sept. 2026")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Résilier Stockage cloud" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Changer de formule pour Stockage cloud" })).toBeNull();
  });
  it("keeps the plan change on a subscription ending in the future", () => {
    renderRow({ subscription: { ...sub, endDate: "2026-12-31" } });
    expect(screen.getByRole("button", { name: "Changer de formule pour Stockage cloud" })).toBeInTheDocument();
  });
  it("shows the start date when not started", () => {
    renderRow({ subscription: { ...sub, prices: [{ ...sub.prices[1] }] } });
    expect(screen.getByTestId("subscription-row")).toHaveTextContent("Commence le 1 nov. 2026");
  });
  it("shows the armed delete and disarms on Escape", async () => {
    const onCancelDelete = vi.fn();
    renderRow({ confirmingDelete: true, onCancelDelete });
    screen.getByRole("button", { name: "Confirmer la suppression de Stockage cloud" }).focus();
    await userEvent.keyboard("{Escape}");
    expect(onCancelDelete).toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Supprimer Stockage cloud" })).toBeNull();
  });
});
