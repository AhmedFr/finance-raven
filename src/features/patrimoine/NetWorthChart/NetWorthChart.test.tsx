import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CURVE_FIXTURE } from "../testing/patrimoineFixtures";
import { NetWorthChart } from "./NetWorthChart";

describe("NetWorthChart", () => {
  it("shows the empty state without points", () => {
    render(<NetWorthChart points={[]} />);
    expect(screen.getByText("Importe des relevés pour voir l'évolution.")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("summarises first and last points and lists every month", () => {
    render(<NetWorthChart points={CURVE_FIXTURE} />);
    const label = screen.getByRole("img").getAttribute("aria-label") ?? "";
    expect(label).toContain("oct. 2026");
    expect(label).toContain("déc. 2026");
    expect(label).toContain("hors impôts dus");
    expect(screen.getAllByRole("row")).toHaveLength(CURVE_FIXTURE.length + 1);
  });

  it("renders a single point", () => {
    render(<NetWorthChart points={CURVE_FIXTURE.slice(0, 1)} />);
    expect(screen.getByRole("img")).toBeInTheDocument();
  });
});
