import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "./appStore";
import { initialState } from "./defaults";
import type { PriceInput, PurchaseInput, SubscriptionInput } from "./appStore.types";

const store = () => useAppStore.getState();
const purchaseInput = (over: Partial<PurchaseInput> = {}): PurchaseInput => ({
  date: "2026-10-05", label: "Clavier", amount: 90, currency: "EUR", scope: "pro", categoryId: "materiel", notes: "", ...over,
});
const priceInput = (over: Partial<PriceInput> = {}): PriceInput => ({
  from: "2026-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: null, ...over,
});
const subInput = (prices: PriceInput[] = [priceInput()]): SubscriptionInput => ({
  label: "Cloud", scope: "pro", categoryId: "logiciels-services", prices, endDate: null,
});

beforeEach(() => useAppStore.setState(initialState("2026-10-09")));

describe("purchases", () => {
  it("adds, updates and removes a purchase", () => {
    const p = store().addPurchase(purchaseInput());
    expect(p.id).toBeTruthy();
    expect(store().expenses.purchases).toEqual([p]);
    store().updatePurchase(p.id, { amount: 100, label: "Clavier mécanique" });
    expect(store().expenses.purchases[0]).toMatchObject({ amount: 100, label: "Clavier mécanique", scope: "pro" });
    store().removePurchase(p.id);
    expect(store().expenses.purchases).toEqual([]);
  });

  it("gives distinct ids", () => {
    const a = store().addPurchase(purchaseInput());
    const b = store().addPurchase(purchaseInput());
    expect(a.id).not.toBe(b.id);
  });
});

describe("subscriptions", () => {
  it("assigns ids to every price and sorts them", () => {
    const s = store().addSubscription(subInput([priceInput({ from: "2026-06-01", amount: 20 }), priceInput()]));
    expect(s.prices.map((p) => p.from)).toEqual(["2026-01-01", "2026-06-01"]);
    expect(new Set(s.prices.map((p) => p.id)).size).toBe(2);
    expect(store().expenses.subscriptions).toEqual([s]);
  });

  it("does not store a subscription without prices", () => {
    const s = store().addSubscription(subInput([]));
    expect(s.prices).toEqual([]);
    expect(store().expenses.subscriptions).toEqual([]);
  });

  it("updates and removes a subscription", () => {
    const s = store().addSubscription(subInput());
    store().updateSubscription(s.id, { label: "Stockage", scope: "perso" });
    expect(store().expenses.subscriptions[0]).toMatchObject({ label: "Stockage", scope: "perso" });
    expect(store().expenses.subscriptions[0].prices).toEqual(s.prices);
    store().removeSubscription(s.id);
    expect(store().expenses.subscriptions).toEqual([]);
  });

  it("changes a price, replacing one with the same date", () => {
    const s = store().addSubscription(subInput());
    store().changeSubscriptionPrice(s.id, priceInput({ from: "2026-11-01", amount: 20, planLabel: "2 To" }));
    store().changeSubscriptionPrice(s.id, priceInput({ from: "2026-11-01", amount: 25 }));
    const prices = store().expenses.subscriptions[0].prices;
    expect(prices.map((p) => [p.from, p.amount])).toEqual([["2026-01-01", 10], ["2026-11-01", 25]]);
  });

  it("ignores a price change on an unknown id", () => {
    const s = store().addSubscription(subInput());
    expect(store().changeSubscriptionPrice("ghost", priceInput({ from: "2026-11-01" }))).toBe(false);
    expect(store().expenses.subscriptions).toEqual([s]);
  });

  it("refuses a price change dated after the end date and leaves the state unchanged", () => {
    const s = store().addSubscription({ ...subInput(), endDate: "2026-12-31" });
    expect(store().changeSubscriptionPrice(s.id, priceInput({ from: "2027-01-01", amount: 20 }))).toBe(false);
    expect(store().expenses.subscriptions).toEqual([s]);
  });

  it("allows a price change dated on the end date", () => {
    const s = store().addSubscription({ ...subInput(), endDate: "2026-12-31" });
    expect(store().changeSubscriptionPrice(s.id, priceInput({ from: "2026-12-31", amount: 20 }))).toBe(true);
    expect(store().expenses.subscriptions[0].prices).toHaveLength(2);
  });

  it("removes a price but never the last one", () => {
    const s = store().addSubscription(subInput([priceInput(), priceInput({ from: "2026-06-01", amount: 20 })]));
    store().removeSubscriptionPrice(s.id, s.prices[1].id);
    expect(store().expenses.subscriptions[0].prices).toHaveLength(1);
    store().removeSubscriptionPrice(s.id, s.prices[0].id);
    expect(store().expenses.subscriptions[0].prices).toHaveLength(1);
  });

  it("cancels and resumes", () => {
    const s = store().addSubscription(subInput());
    store().cancelSubscription(s.id, "2026-12-31");
    expect(store().expenses.subscriptions[0].endDate).toBe("2026-12-31");
    store().cancelSubscription(s.id, null);
    expect(store().expenses.subscriptions[0].endDate).toBeNull();
  });
});
