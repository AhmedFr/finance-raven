import type { Currency } from "../model.types";
import type { RateLookup } from "../fx/rates.types";
import { toEur } from "../fx/convert";
import { fromCents, toCents } from "./cents";

export function paymentAmountEur(amount: number, currency: Currency, date: string, lookup: RateLookup): number | null {
  const abs = Math.abs(amount);
  if (currency === "EUR") return fromCents(toCents(abs));
  const eur = toEur(abs, currency, date, lookup);
  return eur === null ? null : fromCents(toCents(eur));
}
