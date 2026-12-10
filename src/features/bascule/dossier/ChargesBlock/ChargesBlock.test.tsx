import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChargesBlock } from "./ChargesBlock";

const base = { proExpenses: [], defaultYear: 2026, onAdd: vi.fn(), onChange: vi.fn(), onRemove: vi.fn() };

describe("ChargesBlock", () => {
  it("adds a charge with its year, label and amount", async () => {
    const onAdd = vi.fn();
    render(<ChargesBlock {...base} charges={[]} onAdd={onAdd} />);
    const add = screen.getByRole("button", { name: "Ajouter une charge" });
    expect(add).toBeDisabled();
    await userEvent.type(screen.getByLabelText("Libellé de la charge"), "Logiciels");
    await userEvent.type(screen.getByLabelText("Montant de la charge (EUR)"), "600");
    await userEvent.click(add);
    expect(onAdd).toHaveBeenCalledWith({ year: 2026, label: "Logiciels", amount: 600 });
    expect(screen.getByLabelText("Libellé de la charge")).toHaveValue("");
  });

  it("lists existing charges and removes one", async () => {
    const onRemove = vi.fn();
    render(<ChargesBlock {...base} onRemove={onRemove} charges={[{ id: "c1", year: 2026, label: "Logiciels", amount: 600 }]} />);
    expect(screen.getByText(/Total saisi/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Supprimer la charge 1" }));
    expect(onRemove).toHaveBeenCalledWith("c1");
  });

  it("shows a read-only pro expenses line per year", () => {
    render(<ChargesBlock {...base} charges={[]} proExpenses={[{ year: 2026, purchases: 1234, subscriptions: 120, total: 1354 }]} />);
    const list = screen.getByRole("list", { name: "Dépenses pro" });
    const rows = within(list).getAllByTestId("pro-expense-year");
    expect(rows).toHaveLength(1);
    expect(rows[0]).toHaveTextContent(/2026 · Dépenses pro : 1\s?354\s€ \(achats 1\s?234\s€, abonnements 120\s€\)/);
    expect(within(list).queryByRole("textbox")).toBeNull();
    expect(screen.getByText("Calculé depuis l'onglet Dépenses.")).toBeInTheDocument();
  });

  it("hides the pro expenses list when there are none", () => {
    render(<ChargesBlock {...base} charges={[]} />);
    expect(screen.queryByRole("list", { name: "Dépenses pro" })).toBeNull();
  });

  it("explains the empty state", () => {
    render(<ChargesBlock {...base} charges={[]} />);
    expect(screen.getByText(/Aucune charge saisie/)).toBeInTheDocument();
  });
});
