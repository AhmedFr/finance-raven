import { useCallback, useMemo, useState } from "react";
import { useForecast, useMicroExitYear, useRealLiving } from "../../../data/forecast";
import { monthIndex, yearOf } from "../../../domain/dates/dates";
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
  const years = useMemo(() => planYears(creationDate, entries, today), [creationDate, entries, today]);
  const year = selected !== null && years.includes(selected) ? selected : currentYear;
  const { quotes, forecast, forecastFor, foreignCurrencies } = useForecast(monthIndex(Math.max(year, currentYear), 12));
  const realLivingByMonth = useRealLiving(year);

  const build = useCallback(
    (source: Forecast) => buildYearPlan({ year, forecast: source, caisses, monthlyBudget, realLivingByMonth }),
    [year, caisses, monthlyBudget, realLivingByMonth],
  );
  const plan = useMemo(() => build(forecast), [build, forecast]);
  const microExitYear = useMicroExitYear(forecast, year);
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
