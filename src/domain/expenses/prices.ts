import type { FxToEur, Subscription, SubscriptionPrice } from "./expenses.types";
import { amountToEur } from "./toEur";

export const sortPrices = (prices: SubscriptionPrice[]): SubscriptionPrice[] =>
  [...prices].sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0));

export const activePrice = (sub: Subscription, date: string): SubscriptionPrice | null => {
  if (sub.endDate !== null && date > sub.endDate) return null;
  let found: SubscriptionPrice | null = null;
  for (const price of sortPrices(sub.prices)) {
    if (price.from <= date) found = price;
  }
  return found;
};

export const priceMonthlyEur = (price: SubscriptionPrice, fx: FxToEur): number => {
  const eur = amountToEur(price.amount, price.currency, fx);
  return price.period === "annuel" ? eur / 12 : eur;
};
