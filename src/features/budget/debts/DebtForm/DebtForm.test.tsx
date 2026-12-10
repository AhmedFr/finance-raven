import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DebtForm } from "./DebtForm";

const base = { defaultDate: "2026-12-15", onSubmit: vi.fn(), onCancel: vi.fn() };

describe("DebtForm", () => {
  it("submits a debt without schedule", async () => {
    const onSubmit = vi.fn();
    render(<DebtForm {...base} initial={null} onSubmit={onSubmit} />);
    expect(screen.queryByLabelText("Mensualité (€)")).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Créancier"), "Ami");
    await userEvent.type(screen.getByLabelText("Montant (€)"), "500");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(onSubmit).toHaveBeenCalledWith({ creditor: "Ami", amount: 500, startDate: "2026-12-15", schedule: null });
  });

  it("reveals and validates the schedule", async () => {
    const onSubmit = vi.fn();
    render(<DebtForm {...base} initial={null} onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText("Créancier"), "Banque Exemple");
    await userEvent.type(screen.getByLabelText("Montant (€)"), "3000");
    await userEvent.click(screen.getByRole("checkbox", { name: "Échéancier mensuel" }));
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(screen.getByRole("alert")).toHaveTextContent("mensualité");
    await userEvent.type(screen.getByLabelText("Mensualité (€)"), "150");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(onSubmit).toHaveBeenCalledWith({ creditor: "Banque Exemple", amount: 3000, startDate: "2026-12-15", schedule: { monthlyAmount: 150, firstDueDate: "2026-12-15" } });
  });

  it("asks twice before deleting in edit mode", async () => {
    const onDelete = vi.fn();
    const initial = { id: "d", creditor: "Ami", amount: 500, startDate: "2026-01-01", schedule: null, repayments: [] };
    render(<DebtForm {...base} initial={initial} onDelete={onDelete} />);
    expect(screen.getByLabelText("Créancier")).toHaveValue("Ami");
    await userEvent.click(screen.getByRole("button", { name: "Supprimer la dette" }));
    expect(onDelete).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Confirmer la suppression" }));
    expect(onDelete).toHaveBeenCalled();
  });
});
