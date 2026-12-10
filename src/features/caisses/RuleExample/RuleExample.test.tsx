import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RuleExample } from "./RuleExample";

const result = {
  lines: [
    { envelopeId: "r", label: "Réserve fiscale", amount: 750, capped: false, step: "percent_of_gross" as const },
    { envelopeId: "p", label: "Précaution", amount: 500, capped: true, step: "remainder" as const },
  ],
  unallocated: 0,
};

describe("RuleExample", () => {
  it("lists one line per envelope and the unallocated rest", () => {
    render(<RuleExample gross="3000" onGross={vi.fn()} result={result} />);
    const lines = screen.getAllByTestId("example-line");
    expect(lines).toHaveLength(2);
    expect(lines[0].textContent).toMatch(/Réserve fiscale750,00\s€/);
    expect(lines[1].textContent).toContain("objectif atteint");
    expect(screen.getByTestId("example-unallocated").textContent).toMatch(/0,00\s€/);
  });

  it("reports typing in the gross field", async () => {
    const onGross = vi.fn();
    render(<RuleExample gross="" onGross={onGross} result={result} />);
    await userEvent.type(screen.getByLabelText("Exemple sur un encaissement de"), "5");
    expect(onGross).toHaveBeenCalledWith("5");
  });
});
