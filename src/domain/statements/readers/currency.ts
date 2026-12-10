import type { Currency } from "../../model.types";

const SUPPORTED: Currency[] = ["EUR", "USD", "GBP", "CHF"];

export function toCurrency(code: string): Currency | null {
  const upper = code.trim().toUpperCase();
  return SUPPORTED.find((currency) => currency === upper) ?? null;
}
