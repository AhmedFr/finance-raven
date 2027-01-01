import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SimulatorControls } from "./SimulatorControls";
import type { SimulatorControlsProps } from "./SimulatorControls.types";

const props = (over: Partial<SimulatorControlsProps> = {}): SimulatorControlsProps => ({
  years: [2026, 2027, 2028],
  year: 2027,
  values: { year: 2027, revenue: 60000, annualCharges: 1000, salaryShare: 0.5, dividendShare: 0.25, fiscalParts: 1, otherHouseholdIncome: 0, microActivity: "bnc_ssi", microTax: "bareme", vflRate: 2.2 },
  revenueHint: "Calendrier : 60 000 €",
  chargesHint: "Par défaut : charges du dossier 600 € + dépenses pro 400 €",
  onYearChange: vi.fn(),
  onChange: vi.fn(),
  onReset: vi.fn(),
  ...over,
});

describe("SimulatorControls", () => {
  it("renders every labelled control with its value", () => {
    render(<SimulatorControls {...props()} />);
    expect(screen.getByLabelText("Année")).toHaveValue("2027");
    expect(screen.getByLabelText("CA de l'année")).toHaveValue(60000);
    expect(screen.getByLabelText("Part en rémunération")).toHaveValue("50");
    expect(screen.getByLabelText("Part distribuée en dividendes")).toHaveValue("25");
    expect(screen.getByLabelText("Charges annuelles")).toHaveValue(1000);
    expect(screen.getByLabelText("Parts fiscales")).toHaveAttribute("step", "0.5");
    expect(screen.getByLabelText("Autres revenus du foyer")).toHaveValue(0);
    expect(screen.getByText("Calendrier : 60 000 €")).toBeInTheDocument();
    expect(screen.getByText(/Par défaut : charges du dossier 600/)).toBeInTheDocument();
  });
  it("emits scenario patches", async () => {
    const p = props();
    render(<SimulatorControls {...p} />);
    await userEvent.selectOptions(screen.getByLabelText("Année"), "2028");
    expect(p.onYearChange).toHaveBeenCalledWith(2028);
    fireEvent.change(screen.getByLabelText("Part en rémunération"), { target: { value: "70" } });
    expect(p.onChange).toHaveBeenCalledWith({ salaryShare: 0.7 });
    fireEvent.change(screen.getByLabelText("Part distribuée en dividendes"), { target: { value: "10" } });
    expect(p.onChange).toHaveBeenCalledWith({ dividendShare: 0.1 });
    fireEvent.change(screen.getByLabelText("CA de l'année"), { target: { value: "70000" } });
    expect(p.onChange).toHaveBeenCalledWith({ revenueOverride: 70000 });
    fireEvent.change(screen.getByLabelText("Parts fiscales"), { target: { value: "2.5" } });
    expect(p.onChange).toHaveBeenCalledWith({ fiscalParts: 2.5 });
  });
  it("resets to calendar values", async () => {
    const p = props();
    render(<SimulatorControls {...p} />);
    await userEvent.click(screen.getByRole("button", { name: "Revenir aux valeurs du calendrier" }));
    expect(p.onReset).toHaveBeenCalled();
  });
});
