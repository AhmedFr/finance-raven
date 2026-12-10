import { useMemo } from "react";
import { upcomingDeadlines } from "../../domain/dashboard";
import type { Deadline } from "../../domain/dashboard";
import { monthIndex, yearOf } from "../../domain/dates/dates";
import { buildExitCalendar } from "../../domain/exit/exitCalendar";
import { upcomingChanges } from "../../domain/expenses/upcoming";
import { projectReceipts } from "../../domain/projection/projection";
import { keepAside } from "../../domain/summary/summary";
import { listPeriods } from "../../domain/urssaf/urssaf";
import { useLedger } from "../../hooks/useLedger";
import { useSelectedYear } from "../../hooks/useSelectedYear";
import { useAppStore } from "../../store/appStore";
import { irAmountOfYear } from "./irAmountOfYear";

const RECEIPTS_HORIZON_YEARS = 4;

export function useDeadlines(horizonDays: number): { today: string; deadlines: Deadline[] } {
  const ledger = useLedger();
  const paid = useAppStore((s) => s.paid);
  const sources = useAppStore((s) => s.sources);
  const entries = useAppStore((s) => s.entries);
  const bascule = useAppStore((s) => s.bascule);
  const subscriptions = useAppStore((s) => s.expenses.subscriptions);
  const { years, today } = useSelectedYear();
  return useMemo(() => {
    const profile = ledger.profile;
    const first = yearOf(profile.creationDate);
    const receipts = projectReceipts({
      projections: bascule.projections, sources, entries, profile, today,
      untilMonthIndex: monthIndex(first + RECEIPTS_HORIZON_YEARS, 12),
    });
    const calendar = buildExitCalendar({
      profile, sources, entries, activities: bascule.activities, receipts,
      accountantMeetingDate: bascule.accountantMeetingDate, today,
    });
    const keep = keepAside(ledger, paid, years, yearOf(today));
    const deadlines = upcomingDeadlines({
      today,
      horizonDays,
      creationDate: profile.creationDate,
      urssafPeriods: listPeriods(ledger),
      paid,
      irYears: keep.irYears.map((year) => ({ year, amount: irAmountOfYear(ledger, year) })),
      versementLiberatoire: profile.versementLiberatoire,
      keyDates: calendar.keyDates,
      subscriptionChanges: upcomingChanges(subscriptions, today),
    });
    return { today, deadlines };
  }, [ledger, paid, sources, entries, bascule, subscriptions, years, today, horizonDays]);
}
