import type { Deadline } from "../../dashboard/dashboard.types";
import type { Ledger } from "../../ledger/ledger.types";
import type { NotificationPrefs, NotificationState } from "../notifications.types";
import { deadlinesOfState } from "../../dashboard/deadlinesOfState";
import { availableYears } from "../../summary/summary";
import { NOTIFIED_DEADLINE_KINDS } from "../notifications.constants";

export function deadlineSources(
  ledger: Ledger, state: NotificationState, today: string, prefs: NotificationPrefs,
): Deadline[] {
  const { profile, sources, entries, paid, bascule, expenses } = state;
  return deadlinesOfState({
    ledger, sources, entries, paid, bascule, subscriptions: expenses.subscriptions,
    years: availableYears(profile, entries, today), today, horizonDays: prefs.leadDays,
  }).filter((d) => (NOTIFIED_DEADLINE_KINDS as readonly string[]).includes(d.kind));
}
