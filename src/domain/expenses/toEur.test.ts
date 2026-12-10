import { describe, expect, it } from "vitest";
import { FX } from "./expenses.fixtures";
import { amountToEur } from "./toEur";

describe("amountToEur", () => {
  it("keeps EUR unchanged", () => {
    expect(amountToEur(42, "EUR", FX)).toBe(42);
  });

  it("converts foreign currencies", () => {
    expect(amountToEur(100, "USD", FX)).toBe(50);
    expect(amountToEur(10, "GBP", FX)).toBeCloseTo(12);
  });
});
