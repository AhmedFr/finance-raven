import type { Purchase, Subscription, SubscriptionPrice } from "./expenses.types";

export const FX = { USD: 0.5, GBP: 1.2, CHF: 1 };

export const makePrice = (overrides: Partial<SubscriptionPrice> = {}): SubscriptionPrice => ({
  id: "p1",
  from: "2026-01-01",
  amount: 10,
  currency: "EUR",
  period: "mensuel",
  planLabel: null,
  ...overrides,
});

export const makeSub = (overrides: Partial<Subscription> = {}): Subscription => ({
  id: "s1",
  label: "Stockage",
  scope: "pro",
  categoryId: "logiciels-services",
  prices: [makePrice()],
  endDate: null,
  ...overrides,
});

export const makePurchase = (overrides: Partial<Purchase> = {}): Purchase => ({
  id: "a1",
  date: "2026-03-10",
  label: "Clavier",
  amount: 100,
  currency: "EUR",
  scope: "pro",
  categoryId: "materiel",
  notes: "",
  ...overrides,
});
