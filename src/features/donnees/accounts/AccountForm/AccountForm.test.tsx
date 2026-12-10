import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AccountForm } from "./AccountForm";

describe("AccountForm", () => {
  it("labels every field and submits the account", async () => {
    const onSubmit = vi.fn();
    render(<AccountForm initial={null} onSubmit={onSubmit} onCancel={vi.fn()} />);
    for (const name of ["Banque", "Nom du compte", "Devise", "Usage", "Type", "Solde d'ouverture", "Date du solde d'ouverture"]) {
      expect(screen.getByLabelText(name)).toBeInTheDocument();
    }
    expect(screen.queryByRole("button", { name: "Supprimer le compte" })).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Banque"), "Wise");
    await userEvent.type(screen.getByLabelText("Nom du compte"), "Wise EUR");
    await userEvent.selectOptions(screen.getByLabelText("Usage"), "Pro");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ bank: "Wise", label: "Wise EUR", scope: "pro", currency: "EUR" }));
  });
  it("shows the delete button in edit mode", async () => {
    const onDelete = vi.fn();
    const initial = { id: "a", bank: "B", label: "L", currency: "EUR" as const, scope: "pro" as const, kind: "courant" as const, openingBalance: null };
    render(<AccountForm initial={initial} onSubmit={vi.fn()} onCancel={vi.fn()} onDelete={onDelete} />);
    await userEvent.click(screen.getByRole("button", { name: "Supprimer le compte" }));
    expect(onDelete).toHaveBeenCalledOnce();
  });
});
