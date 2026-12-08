import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ProjectionForm } from "./ProjectionForm";

const sources = [
  { id: "a", name: "Atelier Lumen", currency: "EUR" as const, zone: "FR" as const },
  { id: "b", name: "Acme Inc.", currency: "USD" as const, zone: "HORS_UE" as const },
];

const setup = (lags: Record<string, 0 | 1> = {}) => {
  const onSubmit = vi.fn();
  render(<ProjectionForm sources={sources} defaultDate="2027-01-01" lags={lags} onSubmit={onSubmit} onCancel={vi.fn()} />);
  return onSubmit;
};

describe("ProjectionForm", () => {
  it("prefills currency and lag from the chosen source", async () => {
    setup({ b: 1 });
    await userEvent.selectOptions(screen.getByLabelText("Source"), "b");
    expect(screen.getByLabelText("Devise")).toHaveValue("USD");
    expect(screen.getByLabelText("Décalage de paiement")).toHaveValue("1");
  });
  it("submits the parsed segment and lag", async () => {
    const onSubmit = setup();
    await userEvent.type(screen.getByLabelText("Montant mensuel"), "5200");
    await userEvent.selectOptions(screen.getByLabelText("Décalage de paiement"), "1");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(onSubmit).toHaveBeenCalledWith({
      sourceId: "a", lag: 1, segment: { from: "2027-01-01", to: null, monthlyAmount: 5200, currency: "EUR" },
    });
  });
  it("blocks an invalid amount", async () => {
    const onSubmit = setup();
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(screen.getByRole("alert")).toHaveTextContent("montant mensuel");
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
