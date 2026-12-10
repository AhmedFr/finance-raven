import type { Currency } from "../model.types";
import type { RateLookup } from "./rates.types";

export function toEur(amount: number, currency: Currency, date: string, lookup: RateLookup): number | null {
  const rate = lookup(currency, date);
  return rate === null ? null : amount * rate;
}
