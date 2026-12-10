import { describe, expect, it } from "vitest";
import { formatCents } from "./formatCents";

describe("formatCents", () => {
  it("shows two decimals in French euros", () => {
    expect(formatCents(1750)).toMatch(/^1\s750,00\s€$/);
    expect(formatCents(0.5)).toMatch(/^0,50\s€$/);
  });

  it("keeps the sign of negative amounts", () => {
    expect(formatCents(-516)).toMatch(/516,00\s€$/);
    expect(formatCents(-516).startsWith("-")).toBe(true);
  });

  it("falls back to zero for non finite values", () => {
    expect(formatCents(Number.NaN)).toMatch(/^0,00\s€$/);
  });
});
