import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { envelopes, planMonth, realMonth, totals } from "../testing/planFixtures";
import { MonthTable } from "./MonthTable";

describe("MonthTable", () => {
  it("groups the caisse columns apart from the month ones", () => {
    render(<MonthTable year={2027} months={[realMonth]} totals={totals} envelopes={envelopes} hasSplit />);
    expect(screen.getByRole("columnheader", { name: "Ton mois" })).toHaveAttribute("colspan", "4");
    expect(screen.getByRole("columnheader", { name: "Dans tes caisses" })).toHaveAttribute("colspan", "2");
  });

  it("shows no unallocated column without caisses or without a rule", () => {
    const months = [planMonth(1, { unallocated: 500 })];
    const { rerender } = render(<MonthTable year={2027} months={months} totals={totals} envelopes={[]} hasSplit={false} />);
    expect(screen.queryByRole("columnheader", { name: "Non réparti" })).not.toBeInTheDocument();
    rerender(<MonthTable year={2027} months={months} totals={totals} envelopes={envelopes} hasSplit={false} />);
    expect(screen.queryByRole("columnheader", { name: "Non réparti" })).not.toBeInTheDocument();
    rerender(<MonthTable year={2027} months={months} totals={totals} envelopes={envelopes} hasSplit />);
    expect(screen.getByRole("columnheader", { name: "Non réparti" })).toBeInTheDocument();
  });

  it("tells a real month from an estimated one", () => {
    render(<MonthTable year={2027} months={[realMonth, planMonth(2)]} totals={totals} envelopes={envelopes} hasSplit />);
    const real = screen.getByTestId("plan-month-1");
    const estimated = screen.getByTestId("plan-month-2");
    expect(within(real).getByRole("rowheader")).toHaveTextContent("Réel");
    expect(real).toHaveTextContent("réel");
    expect(within(estimated).getByRole("rowheader")).toHaveTextContent("Estimé");
    expect(estimated).toHaveTextContent("budget");
  });
});
