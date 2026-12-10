import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { PurchaseSheet } from "./PurchaseSheet";

const purchase = { id: "p1", date: "2026-06-10", label: "Livre", amount: 12, currency: "EUR" as const, scope: "perso" as const, categoryId: "loisirs", notes: "" };

beforeEach(() => {
  useAppStore.setState({ ...initialState("2026-06-15"), expenses: { purchases: [purchase], subscriptions: [] } });
});

describe("PurchaseSheet", () => {
  it("adds a purchase and closes", async () => {
    const onClose = vi.fn();
    render(<PurchaseSheet state={{ mode: "new" }} defaultDate="2026-06-15" onClose={onClose} />);
    expect(screen.getByText("Nouvel achat")).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Libellé"), "Casque");
    await userEvent.type(screen.getByLabelText("Montant"), "80");
    await userEvent.click(screen.getByRole("button", { name: "Ajouter" }));
    expect(useAppStore.getState().expenses.purchases.map((p) => p.label)).toContain("Casque");
    expect(onClose).toHaveBeenCalledOnce();
  });
  it("edits then removes an existing purchase", async () => {
    const onClose = vi.fn();
    render(<PurchaseSheet state={{ mode: "edit", id: "p1" }} defaultDate="2026-06-15" onClose={onClose} />);
    expect(screen.getByText("Modifier l'achat")).toBeInTheDocument();
    await userEvent.clear(screen.getByLabelText("Libellé"));
    await userEvent.type(screen.getByLabelText("Libellé"), "Roman");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(useAppStore.getState().expenses.purchases[0].label).toBe("Roman");
    await userEvent.click(screen.getByRole("button", { name: "Supprimer" }));
    await userEvent.click(screen.getByRole("button", { name: "Confirmer la suppression" }));
    expect(useAppStore.getState().expenses.purchases).toEqual([]);
  });
});
