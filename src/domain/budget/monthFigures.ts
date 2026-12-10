import { toEur } from "../fx/convert";
import type { RateLookup } from "../fx/rates.types";
import type { Transaction } from "../statements/statements.types";

export interface MonthFigures {
  hasTransactions: boolean;
  byCategory: Map<string, { actual: number; count: number }>;
  uncategorizedOutflow: number;
  unconverted: number;
}

export function monthFigures(transactions: readonly Transaction[], lookup: RateLookup): MonthFigures {
  const byCategory = new Map<string, { actual: number; count: number }>();
  let uncategorizedOutflow = 0;
  let unconverted = 0;
  for (const tx of transactions) {
    const eur = toEur(tx.amount, tx.currency, tx.date, lookup);
    if (eur === null && tx.categoryId !== null) {
      const cur = byCategory.get(tx.categoryId) ?? { actual: 0, count: 0 };
      byCategory.set(tx.categoryId, { actual: cur.actual, count: cur.count + 1 });
    }
    if (eur === null) {
      unconverted += 1;
      continue;
    }
    if (tx.categoryId === null) {
      if (eur < 0) uncategorizedOutflow -= eur;
      continue;
    }
    const cur = byCategory.get(tx.categoryId) ?? { actual: 0, count: 0 };
    byCategory.set(tx.categoryId, { actual: cur.actual - eur, count: cur.count + 1 });
  }
  return { hasTransactions: transactions.length > 0, byCategory, uncategorizedOutflow, unconverted };
}

export function figuresTotal(figures: MonthFigures): number {
  let total = figures.uncategorizedOutflow;
  for (const v of figures.byCategory.values()) total += v.actual;
  return total;
}
