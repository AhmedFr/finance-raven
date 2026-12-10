import type { AlertItem, AlertSources, NotificationClock } from "../notifications.types";
import { isoWeekKey } from "../isoWeekKey";

const plural = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`;

export function weeklyAlerts(sources: AlertSources, clock: NotificationClock): AlertItem[] {
  if (clock.weekday !== 1) return [];
  const parts = [
    plural(sources.deadlines.length, "échéance", "échéances"),
    plural(sources.overdueEntries.length, "paiement en retard", "paiements en retard"),
    plural(sources.missingStatements.length, "relevé manquant", "relevés manquants"),
  ];
  return [{
    key: `weekly_summary:${isoWeekKey(clock.date)}`,
    kind: "weekly_summary",
    title: "Ta semaine finance-raven",
    body: `${parts.join(", ")}.`,
    url: "/",
    date: clock.date,
  }];
}
