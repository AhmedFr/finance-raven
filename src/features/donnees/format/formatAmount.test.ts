import { describe, expect, it } from "vitest";
import { formatAmount } from "./formatAmount";

describe("formatAmount", () => {
  it("keeps the cents in the account currency", () => {
    expect(formatAmount(1987.5, "EUR")).toMatch(/^1\s987,50\s€$/);
    expect(formatAmount(-8, "USD")).toMatch(/^-8,00\s\$US$|^-8,00\s\$$/);
  });
  it("falls back to zero for a non finite amount", () => {
    expect(formatAmount(Number.NaN, "EUR")).toMatch(/^0,00\s€$/);
  });
});
