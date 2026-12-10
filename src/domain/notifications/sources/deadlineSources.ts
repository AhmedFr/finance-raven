import type { Deadline } from "../../dashboard/dashboard.types";
import type { Ledger } from "../../ledger/ledger.types";
import type { NotificationPrefs, NotificationState } from "../notifications.types";
import { upcomingDeadlines } from "../../dashboard/upcomingDeadlines";
import { monthIndex, yearOf } from "../../dates/dates";
import { buildExitCalendar } from "../../exit/exitCalendar";
import { upcomingChanges } from "../../expenses";
import { projectReceipts } from "../../projection/projection";
import { availableYears } from "../../summary/summary";
import { listPeriods } from "../../urssaf/urssaf";
import { NOTIFIED_DEADLINE_KINDS, PROJECTION_HORIZON_YEARS } from "../notifications.constants";
import { irYearsDue } from "./irYears";

export function deadlineSources(
  ledger: Ledger, state: NotificationState, today: string, prefs: NotificationPrefs,
): Deadline[] {
  const { profile, sources, entries, paid, bascule, expenses } = state;
  const first = yearOf(profile.creationDate);
  const receipts = projectReceipts({
    projections: bascule.projections, sources, entries, profile, today,
    untilMonthIndex: monthIndex(first + PROJECTION_HORIZON_YEARS, 12),
  });
  const calendar = buildExitCalendar({
    profile, sources, entries, activities: bascule.activities, receipts,
    accountantMeetingDate: bascule.accountantMeetingDate, today,
  });
  return upcomingDeadlines({
    today,
    horizonDays: prefs.leadDays,
    urssafPeriods: listPeriods(ledger),
    paid,
    irYears: irYearsDue(ledger, paid, availableYears(profile, entries, today)),
    versementLiberatoire: profile.versementLiberatoire,
    keyDates: calendar.keyDates,
    subscriptionChanges: upcomingChanges(expenses.subscriptions, today),
    creationDate: profile.creationDate,
  }).filter((d) => (NOTIFIED_DEADLINE_KINDS as readonly string[]).includes(d.kind));
}
