import type { Currency } from "../model.types";
import { toEur } from "../fx/convert";
import type { RateLookup } from "../fx/rates.types";
import type { Transaction } from "../statements/statements.types";

const EPSILON = 1e-9;
const FOREIGN_TOLERANCE = 0.05;

export interface AmountTarget {
  amount: number;
  currency: Currency;
  eur: number;
}

export function amountCloseness(tx: Transaction, target: AmountTarget, lookup: RateLookup): number | null {
  const paid = Math.abs(tx.amount);
  if (tx.currency === target.currency) {
    const tolerance = Math.max(1, 0.03 * target.amount);
    const diff = Math.abs(paid - target.amount);
    return diff <= tolerance + EPSILON ? Math.max(0, 1 - diff / tolerance) : null;
  }
  const paidEur = toEur(paid, tx.currency, tx.date, lookup);
  if (paidEur === null || target.eur <= 0) return null;
  const tolerance = FOREIGN_TOLERANCE * target.eur;
  const diff = Math.abs(paidEur - target.eur);
  return diff <= tolerance + EPSILON ? Math.max(0, 1 - diff / tolerance) : null;
}

export const sameAmount = (tx: Transaction, target: AmountTarget): boolean =>
  tx.currency === target.currency && Math.abs(Math.abs(tx.amount) - target.amount) <= 0.01 + EPSILON;
