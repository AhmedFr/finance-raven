import { describe, expect, it } from "vitest";
import { paymentAmountEur } from "./paymentAmount";

const lookup = (currency: string) => (currency === "USD" ? 0.9 : null);

describe("paymentAmountEur", () => {
  it("returns the absolute EUR amount", () => {
    expect(paymentAmountEur(-1234.567, "EUR", "2026-11-01", lookup)).toBe(1234.57);
  });
  it("converts with the rate and rounds to the cent", () => {
    expect(paymentAmountEur(-10.01, "USD", "2026-11-01", lookup)).toBe(9.01);
  });
  it("returns null without a rate", () => {
    expect(paymentAmountEur(-10, "GBP", "2026-11-01", lookup)).toBeNull();
  });
});
