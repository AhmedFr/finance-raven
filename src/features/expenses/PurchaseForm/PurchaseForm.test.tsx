import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PurchaseForm } from "./PurchaseForm";

const props = { initial: null, defaultDate: "2026-06-15", onCancel: vi.fn() };

describe("PurchaseForm", () => {
  it("starts with today, pro and the other category", () => {
    render(<PurchaseForm {...props} onSubmit={vi.fn()} />);
    expect(screen.getByLabelText("Date d'achat")).toHaveValue("2026-06-15");
    expect(screen.getByLabelText("Usage")).toHaveValue("pro");
    expect(screen.getByLabelText("Catégorie")).toHaveValue("autre");
    expect(screen.getByLabelText("Montant")).toHaveAttribute("inputmode", "decimal");
  });
  it("submits parsed values", async () => {
    const onSubmit = vi.fn();
    render(<PurchaseForm {...props} onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText("Libellé"), "Casque");
    await userEvent.type(screen.getByLabelText("Montant"), "1234");
    await userEvent.selectOptions(screen.getByLabelText("Catégorie"), "materiel");
    await userEvent.click(screen.getByRole("button", { name: "Ajouter" }));
    expect(onSubmit).toHaveBeenCalledWith({
      date: "2026-06-15", label: "Casque", amount: 1234, currency: "EUR", scope: "pro", categoryId: "materiel", notes: "",
    });
  });
  it("shows validation errors in an alert", async () => {
    const onSubmit = vi.fn();
    render(<PurchaseForm {...props} onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole("button", { name: "Ajouter" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Indique un montant valide.");
    await userEvent.type(screen.getByLabelText("Montant"), "5");
    await userEvent.click(screen.getByRole("button", { name: "Ajouter" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Donne un libellé.");
    expect(onSubmit).not.toHaveBeenCalled();
  });
  it("arms the delete button before deleting", async () => {
    const onDelete = vi.fn();
    const initial = { id: "p", date: "2026-06-10", label: "Livre", amount: 12, currency: "EUR" as const, scope: "perso" as const, categoryId: "loisirs", notes: "" };
    render(<PurchaseForm {...props} initial={initial} onSubmit={vi.fn()} onDelete={onDelete} />);
    expect(screen.getByRole("button", { name: "Enregistrer" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Supprimer" }));
    expect(onDelete).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Confirmer la suppression" }));
    expect(onDelete).toHaveBeenCalledOnce();
  });
});
