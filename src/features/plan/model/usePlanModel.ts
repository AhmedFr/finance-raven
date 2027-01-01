import { useCallback, useMemo, useState } from "react";
import { useForecast, useRealLiving } from "../../../data/forecast";
import { monthIndex, yearOf } from "../../../domain/dates/dates";
import { buildExitCalendar } from "../../../domain/exit/exitCalendar";
import type { Forecast } from "../../../domain/forecast";
import { buildYearPlan, planCases, planYears } from "../../../domain/plan";
import { useToday } from "../../../hooks/useToday";
import { useAppStore } from "../../../store/appStore";

export function usePlanModel() {
  const today = useToday();
  const currentYear = yearOf(today);
  const [selected, setYear] = useState<number | null>(null);
  const creationDate = useAppStore((s) => s.profile.creationDate);
  const monthlyBudget = useAppStore((s) => s.profile.monthlyBudget);
  const entries = useAppStore((s) => s.entries);
  const caisses = useAppStore((s) => s.caisses);
  const sources = useAppStore((s) => s.sources);
  const activities = useAppStore((s) => s.bascule.activities);
  const years = useMemo(() => planYears(creationDate, entries, today), [creationDate, entries, today]);
  const year = selected !== null && years.includes(selected) ? selected : currentYear;
  const { quotes, forecast, forecastFor, foreignCurrencies } = useForecast(monthIndex(Math.max(year, currentYear), 12));
  const realLivingByMonth = useRealLiving(year);

  const build = useCallback(
    (source: Forecast) => buildYearPlan({ year, forecast: source, caisses, monthlyBudget, realLivingByMonth }),
    [year, caisses, monthlyBudget, realLivingByMonth],
  );
  const plan = useMemo(() => build(forecast), [build, forecast]);
  const exitDate = useMemo(
    () =>
      buildExitCalendar({
        profile: forecast.ledger.profile, sources, entries: forecast.ledger.entries, activities,
        receipts: [], accountantMeetingDate: null, today,
      }).exitDate,
    [forecast, sources, activities, today],
  );
  const microExitYear = exitDate !== null && year >= yearOf(exitDate) ? yearOf(exitDate) : null;
  const exposed = year >= currentYear && foreignCurrencies.length > 0;
  const cases = useMemo(
    () => (exposed ? planCases((factor) => build(forecastFor(factor))) : []),
    [exposed, build, forecastFor],
  );

  return {
    year, years, setYear, currentYear, plan, cases, quotes, microExitYear,
    currencies: exposed ? foreignCurrencies : [],
    caissesSetUp: caisses.setupAt !== null,
  };
}
