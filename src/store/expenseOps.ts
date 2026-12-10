import type { Subscription, SubscriptionPrice } from "../domain/expenses/expenses.types";
import { sortPrices } from "../domain/expenses/prices";

export function withPriceChanged(sub: Subscription, price: SubscriptionPrice): Subscription {
  const others = sub.prices.filter((p) => p.from !== price.from && p.id !== price.id);
  return { ...sub, prices: sortPrices([...others, price]) };
}

export function withPriceRemoved(sub: Subscription, priceId: string): Subscription {
  if (sub.prices.length <= 1) return sub;
  return { ...sub, prices: sub.prices.filter((p) => p.id !== priceId) };
}

export function withEndDate(sub: Subscription, endDate: string | null): Subscription {
  return { ...sub, endDate };
}
