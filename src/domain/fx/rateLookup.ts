import type { Currency, ForeignCurrency, Profile } from "../model.types";
import { addDaysIso } from "../dates/dates";
import { ECB_MAX_DAYS_BACK } from "./fx.constants";
import type { EcbRate, RateLookup } from "./rates.types";

export function ecbLookup(rates: EcbRate[]): RateLookup {
  const byKey = new Map<string, number>();
  for (const r of rates) byKey.set(`${r.currency}|${r.date}`, r.perEur);
  return (currency: Currency, date: string) => {
    if (currency === "EUR") return 1;
    for (let back = 0; back <= ECB_MAX_DAYS_BACK; back += 1) {
      const perEur = byKey.get(`${currency}|${back === 0 ? date : addDaysIso(date, -back)}`);
      if (perEur !== undefined) return 1 / perEur;
    }
    return null;
  };
}

export function profileLookup(fxToEur: Profile["fxToEur"]): RateLookup {
  return (currency: Currency) => (currency === "EUR" ? 1 : (fxToEur[currency as ForeignCurrency] ?? null));
}

export function withFallback(primary: RateLookup | null, fallback: RateLookup): RateLookup {
  if (!primary) return fallback;
  return (currency, date) => primary(currency, date) ?? fallback(currency, date);
}
