import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ExitSummary } from "./ExitSummary";

describe("ExitSummary", () => {
  it("states the exit date and its basis", () => {
    render(<ExitSummary exitDate="2028-01-01" basis="projected" horizonYear={2030} today="2027-01-01" />);
    const box = screen.getByTestId("exit-summary");
    expect(within(box).getByText("Sortie obligatoire le 1er janvier 2028")).toBeInTheDocument();
    expect(within(box).getByText("Tu peux rester en micro jusqu'au 31 décembre 2027.")).toBeInTheDocument();
    expect(within(box).getByText("Projeté")).toBeInTheDocument();
  });
  it("states the absence of exit", () => {
    render(<ExitSummary exitDate={null} basis={null} horizonYear={2030} today="2027-01-01" />);
    expect(screen.getByText("Pas de sortie prévue d'ici 2030")).toBeInTheDocument();
  });
  it("labels a real basis", () => {
    render(<ExitSummary exitDate="2027-01-01" basis="real" horizonYear={2030} today="2027-01-01" />);
    expect(screen.getByText("Réel")).toBeInTheDocument();
  });
});
