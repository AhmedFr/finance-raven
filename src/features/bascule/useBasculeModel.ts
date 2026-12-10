import { useMemo } from "react";
import type { BasculeModel } from "./useBasculeModel.types";
import { monthIndex, yearOf } from "../../domain/dates/dates";
import { buildExitCalendar } from "../../domain/exit/exitCalendar";
import { projectReceipts } from "../../domain/projection/projection";
import { useToday } from "../../hooks/useToday";
import { useAppStore } from "../../store/appStore";

const HORIZON_YEARS = 4;

export function useBasculeModel(): BasculeModel {
  const today = useToday();
  const profile = useAppStore((s) => s.profile);
  const sources = useAppStore((s) => s.sources);
  const entries = useAppStore((s) => s.entries);
  const bascule = useAppStore((s) => s.bascule);
  const expenses = useAppStore((s) => s.expenses);

  return useMemo(() => {
    const first = yearOf(profile.creationDate);
    const years = Array.from({ length: HORIZON_YEARS + 1 }, (_, i) => first + i);
    const receipts = projectReceipts({
      projections: bascule.projections, sources, entries, profile, today,
      untilMonthIndex: monthIndex(first + HORIZON_YEARS, 12),
    });
    const calendar = buildExitCalendar({
      profile, sources, entries, activities: bascule.activities, receipts,
      accountantMeetingDate: bascule.accountantMeetingDate, today,
    });
    return { today, profile, sources, entries, bascule, expenses, years, receipts, calendar };
  }, [today, profile, sources, entries, bascule, expenses]);
}
