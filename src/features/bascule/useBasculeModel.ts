import { useMemo } from "react";
import type { BasculeModel } from "./useBasculeModel.types";
import { useFxQuotes } from "../../data/statements";
import { monthIndex, yearOf } from "../../domain/dates/dates";
import { buildExitCalendar } from "../../domain/exit/exitCalendar";
import { moveLatePlanned } from "../../domain/forecast/latePlanned";
import { repriceForecast } from "../../domain/forecast/repriceForecast";
import { FX_CASES } from "../../domain/fx/quotes.constants";
import { ratesOfQuotes, scaleRates } from "../../domain/fx/quotes";
import type { FxRates } from "../../domain/fx/quotes.types";
import { projectReceipts } from "../../domain/projection/projection";
import { useToday } from "../../hooks/useToday";
import { useAppStore } from "../../store/appStore";
import { foreignCurrenciesAhead } from "./useBasculeModel.utils";

const HORIZON_YEARS = 4;

export function useBasculeModel(): BasculeModel {
  const today = useToday();
  const profile = useAppStore((s) => s.profile);
  const sources = useAppStore((s) => s.sources);
  const entries = useAppStore((s) => s.entries);
  const bascule = useAppStore((s) => s.bascule);
  const expenses = useAppStore((s) => s.expenses);
  const quotes = useFxQuotes();

  return useMemo(() => {
    const first = yearOf(profile.creationDate);
    const years = Array.from({ length: HORIZON_YEARS + 1 }, (_, i) => first + i);
    const forecastAt = (rates: FxRates) => {
      const repriced = repriceForecast({ profile, entries }, rates);
      const forecast = { ...repriced, entries: moveLatePlanned(repriced.entries, today) };
      const receipts = projectReceipts({
        projections: bascule.projections, sources, entries, profile: forecast.profile, today,
        untilMonthIndex: monthIndex(first + HORIZON_YEARS, 12),
      });
      const calendar = buildExitCalendar({
        profile: forecast.profile, sources, entries: forecast.entries, activities: bascule.activities, receipts,
        accountantMeetingDate: bascule.accountantMeetingDate, today,
      });
      return { forecast, receipts, calendar };
    };
    const rates = ratesOfQuotes(quotes);
    const { forecast, receipts, calendar } = forecastAt(rates);
    const cases = FX_CASES.map(({ id, factor }) => ({ id, factor, calendar: forecastAt(scaleRates(rates, factor)).calendar }));
    const foreignCurrencies = foreignCurrenciesAhead(entries, receipts);
    return {
      today, profile, sources, entries, bascule, expenses, years, receipts, calendar, forecast, quotes, foreignCurrencies, cases,
    };
  }, [today, profile, sources, entries, bascule, expenses, quotes]);
}
