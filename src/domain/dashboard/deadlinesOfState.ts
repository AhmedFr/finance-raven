import type { BasculeData, Entry, PaidFlags, Source } from "../model.types";
import type { Ledger } from "../ledger/ledger.types";
import type { Subscription } from "../expenses/expenses.types";
import type { Deadline } from "./dashboard.types";
import { monthIndex, yearOf } from "../dates/dates";
import { buildExitCalendar } from "../exit/exitCalendar";
import { upcomingChanges } from "../expenses/upcoming";
import { projectReceipts } from "../projection/projection";
import { keepAside } from "../summary/summary";
import { listPeriods } from "../urssaf/urssaf";
import { RECEIPTS_HORIZON_YEARS } from "./dashboard.constants";
import { irAmountOfYear } from "./irAmountOfYear";
import { upcomingDeadlines } from "./upcomingDeadlines";

export interface DeadlinesOfStateInput {
  ledger: Ledger;
  sources: Source[];
  entries: Entry[];
  paid: PaidFlags;
  bascule: BasculeData;
  subscriptions: Subscription[];
  years: number[];
  today: string;
  horizonDays: number;
}

export function deadlinesOfState({
  ledger, sources, entries, paid, bascule, subscriptions, years, today, horizonDays,
}: DeadlinesOfStateInput): Deadline[] {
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
  return upcomingDeadlines({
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
}
