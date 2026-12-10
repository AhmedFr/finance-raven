import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import type { Subscription } from "../../../domain/expenses/expenses.types";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { SubscriptionsSection } from "./SubscriptionsSection";

const today = "2026-10-09";
const fx = { USD: 0.9, GBP: 1.15, CHF: 1.05 };

const sub = (over: Partial<Subscription> & { id: string; label: string }): Subscription => ({
  scope: "pro", categoryId: "autre", endDate: null,
  prices: [{ id: `${over.id}-p`, from: "2025-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: null }],
  ...over,
});

const seed = (subscriptions: Subscription[]) => {
  useAppStore.setState({ ...initialState(today), onboarded: true });
  useAppStore.setState((s) => ({ expenses: { ...s.expenses, subscriptions } }));
};
const stored = () => useAppStore.getState().expenses.subscriptions;
const renderSection = () => {
  const subs = useAppStore.getState().expenses.subscriptions;
  return render(<SubscriptionsSection subscriptions={subs} today={today} fx={fx} />);
};

beforeEach(() => seed([]));

describe("SubscriptionsSection", () => {
  it("shows an empty state", () => {
    renderSection();
    expect(screen.getByText("Aucun abonnement pour l'instant.")).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Abonnements" })).toBeNull();
  });

  it("lists running subscriptions first by label and ended ones last", () => {
    seed([sub({ id: "a", label: "Zeta" }), sub({ id: "b", label: "Alpha", endDate: "2026-01-31" }), sub({ id: "c", label: "Beta" })]);
    renderSection();
    const rows = within(screen.getByRole("list", { name: "Abonnements" })).getAllByTestId("subscription-row");
    expect(rows.map((r) => within(r).getByRole("heading").textContent)).toEqual(["Beta", "Zeta", "Alpha"]);
  });

  it("adds a subscription through the drawer", async () => {
    renderSection();
    await userEvent.click(screen.getByRole("button", { name: "Ajouter un abonnement" }));
    const dialog = screen.getByRole("dialog", { name: "Nouvel abonnement" });
    await userEvent.type(within(dialog).getByLabelText("Nom de l'abonnement"), "Cloud");
    await userEvent.type(within(dialog).getByLabelText("Montant"), "12");
    await userEvent.click(within(dialog).getByRole("button", { name: "Ajouter" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(stored()).toHaveLength(1);
    expect(stored()[0]).toMatchObject({ label: "Cloud", scope: "pro", endDate: null });
    expect(stored()[0].prices).toMatchObject([{ from: today, amount: 12, currency: "EUR", period: "mensuel" }]);
  });

  it("edits the name and scope", async () => {
    seed([sub({ id: "a", label: "Cloud" })]);
    renderSection();
    await userEvent.click(screen.getByRole("button", { name: "Modifier Cloud" }));
    const dialog = screen.getByRole("dialog", { name: "Modifier l'abonnement" });
    const input = within(dialog).getByLabelText("Nom de l'abonnement");
    await userEvent.clear(input);
    await userEvent.type(input, "Cloud pro");
    await userEvent.selectOptions(within(dialog).getByLabelText("Usage"), "perso");
    await userEvent.click(within(dialog).getByRole("button", { name: "Enregistrer" }));
    expect(stored()[0]).toMatchObject({ label: "Cloud pro", scope: "perso" });
  });

  it("schedules a price change with the default effective date", async () => {
    seed([sub({ id: "a", label: "Cloud" })]);
    renderSection();
    await userEvent.click(screen.getByRole("button", { name: "Changer de formule pour Cloud" }));
    const dialog = screen.getByRole("dialog", { name: "Changer de formule" });
    await userEvent.type(within(dialog).getByLabelText("Montant"), "20");
    await userEvent.click(within(dialog).getByRole("button", { name: "Programmer le changement" }));
    expect(stored()[0].prices.map((p) => [p.from, p.amount])).toEqual([["2025-01-01", 10], ["2026-11-01", 20]]);
  });

  it("cancels at the end of the month by default and resumes", async () => {
    seed([sub({ id: "a", label: "Cloud" })]);
    const view = renderSection();
    await userEvent.click(screen.getByRole("button", { name: "Résilier Cloud" }));
    const dialog = screen.getByRole("dialog", { name: "Résilier l'abonnement" });
    expect(within(dialog).getByLabelText("Dernier jour")).toHaveValue("2026-10-31");
    await userEvent.click(within(dialog).getByRole("button", { name: "Confirmer la résiliation" }));
    expect(stored()[0].endDate).toBe("2026-10-31");
    view.unmount();
    renderSection();
    await userEvent.click(screen.getByRole("button", { name: "Résilier Cloud" }));
    await userEvent.click(screen.getByRole("button", { name: "Reprendre l'abonnement" }));
    expect(stored()[0].endDate).toBeNull();
  });

  it("removes a future price from the edit drawer", async () => {
    const later = { id: "later", from: "2026-11-01", amount: 20, currency: "EUR" as const, period: "mensuel" as const, planLabel: null };
    const base = sub({ id: "a", label: "Cloud" });
    seed([{ ...base, prices: [...base.prices, later] }]);
    renderSection();
    await userEvent.click(screen.getByRole("button", { name: "Modifier Cloud" }));
    await userEvent.click(screen.getByRole("button", { name: "Supprimer le tarif du 1 nov. 2026" }));
    expect(stored()[0].prices).toHaveLength(1);
  });

  it("asks for confirmation before deleting", async () => {
    seed([sub({ id: "a", label: "Cloud" })]);
    renderSection();
    await userEvent.click(screen.getByRole("button", { name: "Supprimer Cloud" }));
    expect(stored()).toHaveLength(1);
    await userEvent.click(screen.getByRole("button", { name: "Confirmer la suppression de Cloud" }));
    expect(stored()).toHaveLength(0);
  });
});
