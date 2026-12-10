import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AssetCreateForm } from "./AssetCreateForm";

const setup = (onSubmit = vi.fn(() => true)) => {
  render(<AssetCreateForm today="2026-12-15" onSubmit={onSubmit} onCancel={vi.fn()} />);
  return onSubmit;
};

describe("AssetCreateForm", () => {
  it("submits a valid asset", () => {
    const onSubmit = setup();
    fireEvent.change(screen.getByLabelText("Nom"), { target: { value: " Voiture test " } });
    fireEvent.change(screen.getByLabelText("Type"), { target: { value: "vehicule" } });
    fireEvent.change(screen.getByLabelText("Valeur (€)"), { target: { value: "8 000" } });
    fireEvent.change(screen.getByLabelText("Date de la valeur"), { target: { value: "2026-12-01" } });
    fireEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(onSubmit).toHaveBeenCalledWith({ label: "Voiture test", kind: "vehicule", value: { date: "2026-12-01", amount: 8000 } });
  });

  it("refuses an empty name", () => {
    const onSubmit = setup();
    fireEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Donne un nom au bien.");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("refuses an invalid value", () => {
    const onSubmit = setup();
    fireEvent.change(screen.getByLabelText("Nom"), { target: { value: "Bien" } });
    fireEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
