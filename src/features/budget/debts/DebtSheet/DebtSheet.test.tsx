import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { defaultBudget } from "../../../../domain/budget";
import { useAppStore } from "../../../../store/appStore";
import { DebtSheet } from "./DebtSheet";

const debt = { id: "d", creditor: "Ami", amount: 500, startDate: "2026-01-01", schedule: null, repayments: [] };

beforeEach(() => {
  useAppStore.setState({ budget: { ...defaultBudget(), debts: [debt] }, addDebt: vi.fn(), updateDebt: vi.fn(), removeDebt: vi.fn() });
});

describe("DebtSheet", () => {
  it("adds a debt", async () => {
    const onClose = vi.fn();
    render(<DebtSheet state={{ mode: "new" }} today="2026-12-15" onClose={onClose} />);
    const dialog = screen.getByRole("dialog", { name: "Dette" });
    await userEvent.type(within(dialog).getByLabelText("Créancier"), "Banque");
    await userEvent.type(within(dialog).getByLabelText("Montant (€)"), "1000");
    await userEvent.click(within(dialog).getByRole("button", { name: "Enregistrer" }));
    expect(useAppStore.getState().addDebt).toHaveBeenCalledWith({ creditor: "Banque", amount: 1000, startDate: "2026-12-15", schedule: null });
    expect(onClose).toHaveBeenCalled();
  });

  it("edits and deletes a debt", async () => {
    render(<DebtSheet state={{ mode: "edit", id: "d" }} today="2026-12-15" onClose={() => {}} />);
    await userEvent.clear(screen.getByLabelText("Montant (€)"));
    await userEvent.type(screen.getByLabelText("Montant (€)"), "600");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(useAppStore.getState().updateDebt).toHaveBeenCalledWith("d", { creditor: "Ami", amount: 600, startDate: "2026-01-01", schedule: null });
    await userEvent.click(screen.getByRole("button", { name: "Supprimer la dette" }));
    await userEvent.click(screen.getByRole("button", { name: "Confirmer la suppression" }));
    expect(useAppStore.getState().removeDebt).toHaveBeenCalledWith("d");
  });
});
