import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ReserveCard } from "./ReserveCard";

describe("ReserveCard", () => {
  it("shows balance against due without alert when covered", () => {
    render(<ReserveCard label="Réserve fiscale" status={{ envelopeId: "r", balance: 1000, due: 800, shortfall: 0, level: "ok" }} />);
    expect(screen.getByTestId("reserve-balance").textContent).toMatch(/1\s000,00\s€/);
    expect(screen.getByTestId("reserve-due").textContent).toMatch(/800,00\s€/);
    expect(screen.queryByTestId("reserve-alert")).not.toBeInTheDocument();
  });

  it("alerts with the shortfall when low", () => {
    render(<ReserveCard label="Réserve fiscale" status={{ envelopeId: "r", balance: 300, due: 800, shortfall: 500, level: "low" }} />);
    expect(screen.getByTestId("reserve-alert").textContent).toMatch(/500,00\s€/);
  });
});
