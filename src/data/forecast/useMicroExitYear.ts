import { useMemo } from "react";
import { yearOf } from "../../domain/dates/dates";
import { buildExitCalendar } from "../../domain/exit/exitCalendar";
import type { Forecast } from "../../domain/forecast";
import { useToday } from "../../hooks/useToday";
import { useAppStore } from "../../store/appStore";

export function useMicroExitYear(forecast: Forecast, year: number): number | null {
  const today = useToday();
  const sources = useAppStore((s) => s.sources);
  const activities = useAppStore((s) => s.bascule.activities);
  const exitDate = useMemo(
    () =>
      buildExitCalendar({
        profile: forecast.ledger.profile, sources, entries: forecast.ledger.entries, activities,
        receipts: [], accountantMeetingDate: null, today,
      }).exitDate,
    [forecast, sources, activities, today],
  );
  return exitDate !== null && year >= yearOf(exitDate) ? yearOf(exitDate) : null;
}
