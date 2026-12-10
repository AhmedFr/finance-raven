import { describe, expect, it } from "vitest";
import { FX, makePrice, makeSub } from "./expenses.fixtures";
import {
  subscriptionCostForYear,
  subscriptionMonthCharge,
  subscriptionMonthlyEurAt,
  subscriptionsMonthlyEurAt,
} from "./subscriptions";

describe("subscriptionMonthlyEurAt", () => {
  it("returns the active monthly equivalent or 0", () => {
    const sub = makeSub({ prices: [makePrice({ from: "2026-02-01", amount: 120, period: "annuel" })] });
    expect(subscriptionMonthlyEurAt(sub, "2026-01-31", FX)).toBe(0);
    expect(subscriptionMonthlyEurAt(sub, "2026-02-01", FX)).toBe(10);
  });

  it("sums several subscriptions", () => {
    const a = makeSub();
    const b = makeSub({ id: "s2", prices: [makePrice({ amount: 5 })] });
    expect(subscriptionsMonthlyEurAt([a, b], "2026-05-05", FX)).toBe(15);
  });
});

describe("subscriptionMonthCharge", () => {
  const changed = makeSub({
    prices: [makePrice({ id: "a", from: "2026-01-01", amount: 10 }), makePrice({ id: "b", from: "2026-07-15", amount: 20 })],
  });

  it("applies a mid-month price change from the next month", () => {
    expect(subscriptionMonthCharge(changed, 2026, 7, FX)).toBe(10);
    expect(subscriptionMonthCharge(changed, 2026, 8, FX)).toBe(20);
  });

  it("applies a price change on the 1st that month", () => {
    const sub = makeSub({
      prices: [makePrice({ id: "a", from: "2026-01-01", amount: 10 }), makePrice({ id: "b", from: "2026-07-01", amount: 20 })],
    });
    expect(subscriptionMonthCharge(sub, 2026, 6, FX)).toBe(10);
    expect(subscriptionMonthCharge(sub, 2026, 7, FX)).toBe(20);
  });

  it("charges the full first month when starting mid-month", () => {
    const sub = makeSub({ prices: [makePrice({ from: "2026-03-15", amount: 10 })] });
    expect(subscriptionMonthCharge(sub, 2026, 2, FX)).toBe(0);
    expect(subscriptionMonthCharge(sub, 2026, 3, FX)).toBe(10);
  });

  it("charges a month with a mid-month cancellation", () => {
    const sub = makeSub({ endDate: "2026-05-10" });
    expect(subscriptionMonthCharge(sub, 2026, 5, FX)).toBe(10);
    expect(subscriptionMonthCharge(sub, 2026, 6, FX)).toBe(0);
  });

  it("charges nothing in the month after an end on the last day of the previous month", () => {
    const sub = makeSub({ endDate: "2026-04-30" });
    expect(subscriptionMonthCharge(sub, 2026, 4, FX)).toBe(10);
    expect(subscriptionMonthCharge(sub, 2026, 5, FX)).toBe(0);
  });

  it("returns 0 for a subscription without price", () => {
    expect(subscriptionMonthCharge(makeSub({ prices: [] }), 2026, 1, FX)).toBe(0);
  });
});

describe("subscriptionCostForYear", () => {
  it("sums a price change mid-year", () => {
    const sub = makeSub({
      prices: [makePrice({ id: "a", from: "2026-01-01", amount: 10 }), makePrice({ id: "b", from: "2026-07-01", amount: 20 })],
    });
    expect(subscriptionCostForYear(sub, 2026, FX)).toBe(6 * 10 + 6 * 20);
  });

  it("uses annual price over 12 months", () => {
    const sub = makeSub({ prices: [makePrice({ amount: 99, period: "annuel" })] });
    expect(subscriptionCostForYear(sub, 2026, FX)).toBeCloseTo(99);
  });

  it("converts a foreign currency", () => {
    const sub = makeSub({ prices: [makePrice({ amount: 20, currency: "USD" })] });
    expect(subscriptionCostForYear(sub, 2026, FX)).toBe(120);
  });

  it("counts a start mid-year and an end", () => {
    const sub = makeSub({ prices: [makePrice({ from: "2026-03-20" })], endDate: "2026-08-31" });
    expect(subscriptionCostForYear(sub, 2026, FX)).toBe(60);
  });

  it("is 0 for a year before the start", () => {
    expect(subscriptionCostForYear(makeSub(), 2025, FX)).toBe(0);
  });
});
