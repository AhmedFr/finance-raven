import { describe, expect, it } from "vitest";
import { FX, makePrice, makeSub } from "./expenses.fixtures";
import { activePrice, priceMonthlyEur, sortPrices } from "./prices";

const sub = makeSub({
  prices: [makePrice({ id: "b", from: "2026-06-15", amount: 20 }), makePrice({ id: "a", from: "2026-01-01", amount: 10 })],
});

describe("sortPrices", () => {
  it("sorts by from ascending without mutating", () => {
    const input = sub.prices;
    expect(sortPrices(input).map((p) => p.id)).toEqual(["a", "b"]);
    expect(input.map((p) => p.id)).toEqual(["b", "a"]);
  });
});

describe("activePrice", () => {
  it("returns null before the first price", () => {
    expect(activePrice(sub, "2025-12-31")).toBeNull();
  });

  it("applies a price from its from date inclusive", () => {
    expect(activePrice(sub, "2026-06-14")?.id).toBe("a");
    expect(activePrice(sub, "2026-06-15")?.id).toBe("b");
  });

  it("keeps the last active day inclusive and then none", () => {
    const ended = { ...sub, endDate: "2026-08-31" };
    expect(activePrice(ended, "2026-08-31")?.id).toBe("b");
    expect(activePrice(ended, "2026-09-01")).toBeNull();
  });
});

describe("priceMonthlyEur", () => {
  it("returns the amount for monthly", () => {
    expect(priceMonthlyEur(makePrice({ amount: 13 }), FX)).toBe(13);
  });

  it("divides annual by 12", () => {
    expect(priceMonthlyEur(makePrice({ amount: 120, period: "annuel" }), FX)).toBe(10);
  });

  it("converts foreign currency", () => {
    expect(priceMonthlyEur(makePrice({ amount: 240, currency: "USD", period: "annuel" }), FX)).toBe(10);
  });
});
