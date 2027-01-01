import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { EnvelopeView } from "../../../domain/caisses";
import { envelope } from "../testing/caissesFixtures";
import { EnvelopeSummary } from "./EnvelopeSummary";

const view = (over: Partial<EnvelopeView> = {}): EnvelopeView => ({
  envelope: envelope({ goal: 500 }), balance: 250, progress: 0.5, projection: { reached: false, monthlyPace: 0, date: null, basis: null, until: null }, ...over,
});

describe("EnvelopeSummary", () => {
  it("shows amount, goal, progress and the pace note", () => {
    render(<EnvelopeSummary view={view()} />);
    expect(screen.getByTestId("envelope-amount").textContent).toMatch(/250,00\s€/);
    expect(screen.getByText(/Objectif/).textContent).toMatch(/500,00\s€/);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "50");
    expect(screen.getByText("Pas de rythme pour estimer")).toBeInTheDocument();
  });

  it("hides the goal block without goal", () => {
    render(<EnvelopeSummary view={view({ envelope: envelope({ goal: null }), progress: null })} />);
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });
});
