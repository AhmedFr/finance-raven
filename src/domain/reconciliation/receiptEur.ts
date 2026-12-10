import type { Currency } from "../model.types";
import type { RateLookup } from "../fx/rates.types";
import { eurAtRate } from "../fx/fx";

export function declaredEur(amount: number, currency: Currency, date: string, ecb: RateLookup | null): number | null {
  if (currency === "EUR" || !ecb) return null;
  const rate = ecb(currency, date);
  return rate === null ? null : eurAtRate(amount, rate);
}
