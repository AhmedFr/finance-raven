import type { RateLookup } from "../fx/rates.types";
import { toEur } from "../fx/convert";
import { daysBetween } from "../dates/dates";
import type { Transaction } from "./statements.types";
import type { TransferTolerance } from "./statements.constants";

export interface TransferFit {
  dayGap: number;
  amountGap: number;
}

export function transferFit(out: Transaction, inn: Transaction, rates: RateLookup, tolerance: TransferTolerance): TransferFit | null {
  if (out.accountId === inn.accountId || out.amount >= 0 || inn.amount <= 0) return null;
  if (out.transferPairId || inn.transferPairId) return null;
  const dayGap = Math.abs(daysBetween(out.date, inn.date));
  if (dayGap > tolerance.maxDays) return null;
  if (out.currency === inn.currency) {
    const amountGap = Math.abs(out.amount + inn.amount);
    const limit = Math.max(tolerance.sameCurrencyAbs, tolerance.sameCurrencyRatio * Math.abs(out.amount));
    return amountGap <= limit ? { dayGap, amountGap } : null;
  }
  const eurOut = toEur(out.amount, out.currency, out.date, rates);
  const eurIn = toEur(inn.amount, inn.currency, inn.date, rates);
  if (eurOut === null || eurIn === null) return null;
  const amountGap = Math.abs(eurOut + eurIn);
  return amountGap <= tolerance.crossCurrencyRatio * Math.abs(eurOut) ? { dayGap, amountGap } : null;
}

export const compareFit = (a: TransferFit, b: TransferFit) => a.dayGap - b.dayGap || a.amountGap - b.amountGap;
