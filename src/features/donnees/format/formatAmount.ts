import type { Currency } from "../../../domain/model.types";

const formatters = new Map<Currency, Intl.NumberFormat>();

export function formatAmount(amount: number, currency: Currency): string {
  let f = formatters.get(currency);
  if (!f) {
    f = new Intl.NumberFormat("fr-FR", { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2 });
    formatters.set(currency, f);
  }
  return f.format(Number.isFinite(amount) ? amount : 0);
}
