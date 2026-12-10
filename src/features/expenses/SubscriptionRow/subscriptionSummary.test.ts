import { describe, expect, it } from "vitest";
import type { Subscription, SubscriptionPrice } from "../../../domain/expenses/expenses.types";
import { summarizeSubscription } from "./subscriptionSummary";

const price = (over: Partial<SubscriptionPrice>): SubscriptionPrice => ({
  id: "p", from: "2025-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: null, ...over,
});
const sub = (prices: SubscriptionPrice[], endDate: string | null = null): Subscription => ({
  id: "s", label: "S", scope: "pro", categoryId: "autre", prices, endDate,
});
const today = "2026-10-09";
const plain = (text: string | null) => text?.replace(/\s/g, " ") ?? null;
const plainSummary = (s: Subscription) => {
  const r = summarizeSubscription(s, today);
  return { ...r, priceText: plain(r.priceText), nextText: plain(r.nextText) };
};

describe("summarizeSubscription", () => {
  it("shows the current price", () => {
    expect(plainSummary(sub([price({ planLabel: "Base" })]))).toEqual({
      priceText: "10 € / mois", planLabel: "Base", nextText: null, ended: false,
    });
  });
  it("announces a scheduled price change", () => {
    const s = sub([price({ id: "a" }), price({ id: "b", from: "2026-11-01", amount: 20 })]);
    expect(plainSummary(s).nextText).toBe("Passe à 20 € / mois le 1 nov. 2026");
    expect(plainSummary(s).priceText).toBe("10 € / mois");
  });
  it("announces a scheduled cancellation", () => {
    const s = plainSummary(sub([price({})], "2026-12-31"));
    expect(s.nextText).toBe("Fin le 31 déc. 2026");
    expect(s.ended).toBe(false);
  });
  it("shows the start date when the first price is in the future, without a duplicate change", () => {
    const s = plainSummary(sub([price({ from: "2026-11-01", planLabel: "Pro" })]));
    expect(s).toEqual({ priceText: "Commence le 1 nov. 2026", planLabel: "Pro", nextText: null, ended: false });
  });
  it("keeps the last price of an ended subscription", () => {
    const s = plainSummary(sub([price({ amount: 15 })], "2026-09-30"));
    expect(s.ended).toBe(true);
    expect(s.priceText).toBe("15 € / mois");
    expect(s.nextText).toBeNull();
  });
});
