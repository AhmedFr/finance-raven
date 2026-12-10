import type { Currency } from "../model.types";

export interface EcbRate {
  date: string;
  currency: string;
  perEur: number;
}

export type RateLookup = (currency: Currency, date: string) => number | null;
