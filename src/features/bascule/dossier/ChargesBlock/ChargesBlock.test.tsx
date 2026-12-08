import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChargesBlock } from "./ChargesBlock";

const base = { defaultYear: 2026, onAdd: vi.fn(), onChange: vi.fn(), onRemove: vi.fn() };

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
    await userEvent.click(screen.getByRole("button", { name: "Supprimer la charge Logiciels" }));
    expect(onRemove).toHaveBeenCalledWith("c1");
  });

  it("explains the empty state", () => {
    render(<ChargesBlock {...base} charges={[]} />);
    expect(screen.getByText(/Aucune charge saisie/)).toBeInTheDocument();
  });
});
