import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChargeRow } from "./ChargeRow";

const charge = { id: "c1", year: 2026, label: "Logiciels", amount: 600 };

describe("ChargeRow", () => {
  it("reports edits to the amount", async () => {
    const onChange = vi.fn();
    render(<ul><ChargeRow charge={charge} onChange={onChange} onRemove={vi.fn()} /></ul>);
    const field = screen.getByLabelText("Montant de Logiciels");
    await userEvent.clear(field);
    await userEvent.type(field, "750,5");
    expect(onChange).toHaveBeenLastCalledWith({ amount: 750.5 });
  });

  it("removes the charge", async () => {
    const onRemove = vi.fn();
    render(<ul><ChargeRow charge={charge} onChange={vi.fn()} onRemove={onRemove} /></ul>);
    await userEvent.click(screen.getByRole("button", { name: "Supprimer la charge Logiciels" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});
