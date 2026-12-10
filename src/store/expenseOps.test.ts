import { describe, expect, it } from "vitest";
import type { Subscription, SubscriptionPrice } from "../domain/expenses/expenses.types";
import { withEndDate, withPriceChanged, withPriceRemoved } from "./expenseOps";

const price = (id: string, from: string, amount = 10): SubscriptionPrice => ({
  id, from, amount, currency: "EUR", period: "mensuel", planLabel: null,
});
const sub = (prices: SubscriptionPrice[]): Subscription => ({
  id: "s1", label: "Cloud", scope: "pro", categoryId: "autre", prices, endDate: null,
});

describe("withPriceChanged", () => {
  it("adds a price and keeps prices sorted", () => {
    const next = withPriceChanged(sub([price("a", "2026-01-01"), price("c", "2026-09-01")]), price("b", "2026-05-01", 15));
    expect(next.prices.map((p) => p.id)).toEqual(["a", "b", "c"]);
  });

  it("replaces a price with the same from date", () => {
    const next = withPriceChanged(sub([price("a", "2026-01-01")]), price("b", "2026-01-01", 25));
    expect(next.prices).toEqual([price("b", "2026-01-01", 25)]);
  });

  it("does not mutate its input", () => {
    const base = sub([price("a", "2026-01-01")]);
    withPriceChanged(base, price("b", "2026-02-01"));
    expect(base.prices).toHaveLength(1);
  });
});

describe("withPriceRemoved", () => {
  it("removes a price", () => {
    expect(withPriceRemoved(sub([price("a", "2026-01-01"), price("b", "2026-02-01")]), "a").prices.map((p) => p.id)).toEqual(["b"]);
  });

  it("never removes the last price", () => {
    const base = sub([price("a", "2026-01-01")]);
    expect(withPriceRemoved(base, "a")).toEqual(base);
  });
});

describe("withEndDate", () => {
  it("sets and clears the end date", () => {
    const ended = withEndDate(sub([price("a", "2026-01-01")]), "2026-12-31");
    expect(ended.endDate).toBe("2026-12-31");
    expect(withEndDate(ended, null).endDate).toBeNull();
  });
});
