import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { vflConditions } from "../../../../domain/statuses/vflConditions";
import { VflConditions } from "./VflConditions";

const renderFor = (year: number, active = false) =>
  render(<VflConditions year={year} parts={2} active={active} conditions={vflConditions({ year, parts: 2, creationDate: "2025-03-10", today: "2027-01-01" })} />);

describe("VflConditions", () => {
  it("gives the household threshold, the N-2 year and says when the date is behind", () => {
    renderFor(2027);
    const box = screen.getByTestId("vfl-conditions");
    expect(box).toHaveTextContent(/2025 doit être de 59\s?158/);
    expect(box).toHaveTextContent("30 sept. 2026");
    expect(box).toHaveTextContent("Date passée");
    expect(box).not.toHaveTextContent("révisé chaque année");
  });

  it("warns that the threshold changes for another year, without a passed mention for a future date", () => {
    renderFor(2028);
    const box = screen.getByTestId("vfl-conditions");
    expect(box).toHaveTextContent("révisé chaque année");
    expect(box).not.toHaveTextContent("Date passée");
  });

  it("says when the profile already has the option", () => {
    renderFor(2027, true);
    expect(screen.getByTestId("vfl-conditions")).toHaveTextContent("déjà activée");
    expect(screen.queryByText("Date passée")).toBeNull();
  });
});
