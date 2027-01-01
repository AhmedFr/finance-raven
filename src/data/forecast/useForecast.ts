import { useMemo } from "react";
import type { Forecast } from "../../domain/forecast/forecast.types";
import { buildForecast } from "../../domain/forecast/buildForecast";
import { ECB_CURRENCIES } from "../../domain/fx/fx.constants";
import { ratesOfQuotes, scaleRates } from "../../domain/fx/quotes";
import type { FxQuotes } from "../../domain/fx/quotes.types";
import type { Currency, ForeignCurrency } from "../../domain/model.types";
import { useToday } from "../../hooks/useToday";
import { useAppStore } from "../../store/appStore";
import { useFxQuotes } from "../statements/useFxQuotes";
import { memoizeByFactor } from "./memoizeByFactor";

export interface ForecastView {
  today: string;
  quotes: FxQuotes;
  forecast: Forecast;
  forecastFor(factor: number): Forecast;
  foreignCurrencies: ForeignCurrency[];
}

export function useForecast(untilMonthIndex: number): ForecastView {
  const today = useToday();
  const quotes = useFxQuotes();
  const profile = useAppStore((s) => s.profile);
  const sources = useAppStore((s) => s.sources);
  const entries = useAppStore((s) => s.entries);
  const projections = useAppStore((s) => s.bascule.projections);

  const forecastFor = useMemo(
    () =>
      memoizeByFactor((factor) =>
        buildForecast({
          profile, sources, entries, projections, today, untilMonthIndex,
          fx: scaleRates(ratesOfQuotes(quotes), factor),
        }),
      ),
    [profile, sources, entries, projections, today, untilMonthIndex, quotes],
  );

  return useMemo(() => {
    const forecast = forecastFor(1);
    const present = new Set<Currency>();
    for (const e of entries) if (e.status === "prevu" && e.eurReceived == null) present.add(e.currency);
    for (const r of forecast.receipts) if (r.kind === "projected") present.add(r.currency);
    const foreignCurrencies = ECB_CURRENCIES.filter((c) => present.has(c));
    return { today, quotes, forecast, forecastFor, foreignCurrencies };
  }, [today, quotes, entries, forecastFor]);
}
