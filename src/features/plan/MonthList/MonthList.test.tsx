import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { envelopes, planMonth, realMonth } from "../testing/planFixtures";
import { MonthList } from "./MonthList";

describe("MonthList", () => {
  it("tells real, current and estimated months apart and opens only the current one", () => {
    render(<MonthList year={2027} months={[realMonth, planMonth(2, { state: "current" }), planMonth(3)]} envelopes={envelopes} hasSplit />);
    const real = screen.getByTestId("plan-month-1");
    const current = screen.getByTestId("plan-month-2");
    const estimated = screen.getByTestId("plan-month-3");
    expect(real).toHaveTextContent("Réel");
    expect(real).toHaveTextContent("Vie courante réel");
    expect(estimated).toHaveTextContent("Estimé");
    expect(estimated).toHaveTextContent("Vie courante budget");
    expect(current).toHaveAttribute("open");
    expect(real).not.toHaveAttribute("open");
    expect(estimated).not.toHaveAttribute("open");
  });
});
