import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChargeRow } from "./ChargeRow";

const charge = { id: "c1", year: 2026, label: "Logiciels", amount: 600 };

function setup(onChange = vi.fn(), onRemove = vi.fn()) {
  render(<ul><ChargeRow charge={charge} position={1} onChange={onChange} onRemove={onRemove} /></ul>);
  return { onChange, onRemove };
}

describe("ChargeRow", () => {
  it("commits the amount on blur only", async () => {
    const { onChange } = setup();
    const field = screen.getByLabelText("Montant de la charge 1");
    await userEvent.clear(field);
    await userEvent.type(field, "750,5");
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.tab();
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ amount: 750.5 });
  });

  it("keeps the same aria-labels while typing", async () => {
    setup();
    const field = screen.getByLabelText("Libellé de la charge 1");
    await userEvent.clear(field);
    await userEvent.type(field, "Assurance");
    expect(screen.getByLabelText("Libellé de la charge 1")).toHaveValue("Assurance");
    expect(screen.getByRole("button", { name: "Supprimer la charge 1" })).toBeInTheDocument();
  });

  it("keeps the previous amount when the field is emptied or negative", async () => {
    const { onChange } = setup();
    const field = screen.getByLabelText("Montant de la charge 1");
    await userEvent.clear(field);
    await userEvent.tab();
    expect(field).toHaveValue("600");
    await userEvent.clear(field);
    await userEvent.type(field, "-5");
    await userEvent.tab();
    expect(field).toHaveValue("600");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("rejects an incomplete or out of range year and accepts a valid one", async () => {
    const { onChange } = setup();
    const field = screen.getByLabelText("Année de la charge 1");
    await userEvent.clear(field);
    await userEvent.type(field, "202");
    await userEvent.tab();
    expect(field).toHaveValue("2026");
    await userEvent.clear(field);
    await userEvent.type(field, "1850");
    await userEvent.tab();
    expect(field).toHaveValue("2026");
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.clear(field);
    await userEvent.type(field, "2027");
    await userEvent.tab();
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ year: 2027 });
  });

  it("removes the charge", async () => {
    const { onRemove } = setup();
    await userEvent.click(screen.getByRole("button", { name: "Supprimer la charge 1" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});
