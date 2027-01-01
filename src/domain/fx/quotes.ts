import type { ForeignCurrency, Profile } from "../model.types";
import { ECB_CURRENCIES } from "./fx.constants";
import type { FxQuote, FxQuotes, FxRates } from "./quotes.types";
import type { EcbRate } from "./rates.types";

const byCurrency = <T>(value: (currency: ForeignCurrency) => T): Record<ForeignCurrency, T> =>
  Object.fromEntries(ECB_CURRENCIES.map((c) => [c, value(c)])) as Record<ForeignCurrency, T>;

export function latestQuotes(rates: EcbRate[], fxToEur: Profile["fxToEur"], today: string): FxQuotes {
  const latest = new Map<string, EcbRate>();
  for (const rate of rates) {
    if (rate.date > today || !(rate.perEur > 0)) continue;
    const known = latest.get(rate.currency);
    if (!known || rate.date > known.date) latest.set(rate.currency, rate);
  }
  return byCurrency((currency): FxQuote => {
    const found = latest.get(currency);
    return found
      ? { currency, rate: 1 / found.perEur, date: found.date, source: "bce" }
      : { currency, rate: fxToEur[currency], date: null, source: "profil" };
  });
}

export const ratesOfQuotes = (quotes: FxQuotes): FxRates => byCurrency((c) => quotes[c].rate);

export const scaleRates = (rates: FxRates, factor: number): FxRates => byCurrency((c) => rates[c] * factor);
