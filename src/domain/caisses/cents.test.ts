import { describe, expect, it } from "vitest";
import { CENT_TOLERANCE, fromCents, toCents } from "./cents";

describe("cents", () => {
  it("converts to integer cents and back", () => {
    expect(toCents(0.01)).toBe(1);
    expect(toCents(100.01)).toBe(10001);
    expect(toCents(1.005 * 1000)).toBe(100500);
    expect(toCents(-2.5)).toBe(-250);
    expect(fromCents(10001)).toBe(100.01);
  });
  it("treats non finite numbers as zero", () => {
    expect(toCents(Number.NaN)).toBe(0);
    expect(toCents(Infinity)).toBe(0);
  });
  it("keeps a one euro tolerance", () => {
    expect(CENT_TOLERANCE).toBe(1);
  });
});
