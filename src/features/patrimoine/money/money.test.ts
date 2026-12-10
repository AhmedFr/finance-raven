import { describe, expect, it } from "vitest";
import { formatAmount, formatNegated, normalizeAmount } from "./index";

const plain = (s: string) => s.replace(/\s/g, " ");

describe("money", () => {
  it("normalises negative zero and non finite values", () => {
    expect(Object.is(normalizeAmount(-0), 0)).toBe(true);
    expect(Object.is(normalizeAmount(-0.004), 0)).toBe(true);
    expect(normalizeAmount(Number.NaN)).toBe(0);
  });

  it("formats to the cent in any currency", () => {
    expect(plain(formatAmount(2563.27))).toBe("2 563,27 €");
    expect(plain(formatAmount(10.5, "USD"))).toMatch(/10,50/);
  });

  it("never shows a negative zero", () => {
    expect(plain(formatAmount(-0))).toBe("0,00 €");
    expect(plain(formatNegated(0))).toBe("0,00 €");
    expect(plain(formatNegated(0.001))).toBe("0,00 €");
  });

  it("negates real amounts", () => {
    expect(plain(formatNegated(800))).toMatch(/^[-−]800,00 €$/);
  });
});
