import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeExitYear } from "../calendar.fixtures";
import { ExitYearRow } from "./ExitYearRow";

const renderRow = (y = makeExitYear()) => render(<ul><ExitYearRow year={y} /></ul>);

describe("ExitYearRow", () => {
  it("shows year, status, ratio and the kinds present", () => {
    renderRow(makeExitYear({ year: 2027, caReal: 20_000, caPlanned: 0, caProjected: 10_000, caTotal: 30_000, ratio: 0.5 }));
    const row = screen.getByTestId("exit-year-2027");
    expect(within(row).getByText("Pas de risque")).toBeInTheDocument();
    expect(within(row).getByText(/50 %/)).toBeInTheDocument();
    expect(within(row).getByText("Réel")).toBeInTheDocument();
    expect(within(row).getByText("Projeté")).toBeInTheDocument();
    expect(within(row).queryByText("Prévu")).toBeNull();
  });
  it("adds the exit date when the exit is required", () => {
    renderRow(makeExitYear({ year: 2027, status: "exit_required", exitDate: "2028-01-01", over: true }));
    const row = screen.getByTestId("exit-year-2027");
    expect(within(row).getByText("Sortie obligatoire")).toBeInTheDocument();
    expect(within(row).getByText("le 1er janvier 2028")).toBeInTheDocument();
    expect(within(row).getByText(/Dernière année en micro/)).toBeInTheDocument();
  });
  it("explains the mixed cap", () => {
    renderRow(makeExitYear({ cap: { kind: "mixed", globalCap: 188_700, servicesCap: 77_700 } }));
    expect(screen.getByText(/Activité mixte/)).toBeInTheDocument();
  });
  it("omits the mixed note otherwise", () => {
    renderRow();
    expect(screen.queryByText(/Activité mixte/)).toBeNull();
  });
});
