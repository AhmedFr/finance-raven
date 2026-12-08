import { describe, expect, it } from "vitest";
import { barShares, formatLongDate } from "./calendar.utils";

describe("formatLongDate", () => {
  it("writes the first of the month as 1er", () => {
    expect(formatLongDate("2028-01-01")).toBe("1er janvier 2028");
  });
  it("writes other days as numbers", () => {
    expect(formatLongDate("2027-09-30")).toBe("30 septembre 2027");
  });
});

describe("barShares", () => {
  it("scales to the cap when the total is below it", () => {
    const s = barShares(10_000, 5_000, 5_000, 40_000);
    expect(s).toEqual({ real: 25, planned: 12.5, projected: 12.5, cap: 100 });
  });
  it("scales to the total when it exceeds the cap", () => {
    const s = barShares(30_000, 0, 30_000, 40_000);
    expect(s.real + s.planned + s.projected).toBeCloseTo(100);
    expect(s.cap).toBeCloseTo(66.67, 1);
  });
  it("never divides by zero", () => {
    expect(barShares(0, 0, 0, 0)).toEqual({ real: 0, planned: 0, projected: 0, cap: 0 });
  });
});
