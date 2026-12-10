import { lastDayOfMonth, toIso } from "../dates/dates";
import type { FxToEur, Subscription } from "./expenses.types";
import { activePrice, priceMonthlyEur, sortPrices } from "./prices";

export const subscriptionMonthlyEurAt = (sub: Subscription, date: string, fx: FxToEur): number => {
  const price = activePrice(sub, date);
  return price ? priceMonthlyEur(price, fx) : 0;
};

export const subscriptionsMonthlyEurAt = (subs: Subscription[], date: string, fx: FxToEur): number =>
  subs.reduce((sum, sub) => sum + subscriptionMonthlyEurAt(sub, date, fx), 0);

export const subscriptionMonthCharge = (sub: Subscription, year: number, month: number, fx: FxToEur): number => {
  const first = sortPrices(sub.prices)[0];
  if (!first) return 0;
  const monthStart = toIso(year, month, 1);
  const monthEnd = toIso(year, month, lastDayOfMonth(year, month));
  const probe = first.from > monthStart ? first.from : monthStart;
  if (probe > monthEnd) return 0;
  return subscriptionMonthlyEurAt(sub, probe, fx);
};

export const subscriptionCostForYear = (sub: Subscription, year: number, fx: FxToEur): number => {
  let total = 0;
  for (let month = 1; month <= 12; month += 1) total += subscriptionMonthCharge(sub, year, month, fx);
  return total;
};
