import { parseIso } from "../dates/dates";
import type { FxToEur, Purchase } from "./expenses.types";
import { amountToEur } from "./toEur";

export const purchaseEur = (p: Purchase, fx: FxToEur): number => amountToEur(p.amount, p.currency, fx);

export const purchasesByMonth = (purchases: Purchase[], year: number, fx: FxToEur): number[] => {
  const months = Array.from({ length: 12 }, () => 0);
  for (const p of purchases) {
    const { y, m } = parseIso(p.date);
    if (y === year) months[m - 1] += purchaseEur(p, fx);
  }
  return months;
};

export const purchasesTotalForYear = (purchases: Purchase[], year: number, fx: FxToEur): number =>
  purchasesByMonth(purchases, year, fx).reduce((sum, v) => sum + v, 0);
