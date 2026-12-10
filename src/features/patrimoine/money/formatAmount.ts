import type { Currency } from "../../../domain/model.types";
import { normalizeAmount } from "./normalizeAmount";

const formatters = new Map<Currency, Intl.NumberFormat>();

const formatterFor = (currency: Currency) => {
  let f = formatters.get(currency);
  if (!f) {
    f = new Intl.NumberFormat("fr-FR", { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2 });
    formatters.set(currency, f);
  }
  return f;
};

export const formatAmount = (x: number, currency: Currency = "EUR"): string => formatterFor(currency).format(normalizeAmount(x));

export const formatNegated = (x: number, currency: Currency = "EUR"): string => formatAmount(-x, currency);
