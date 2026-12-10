import type { AlertItem, AlertsInput } from "./notifications.types";
import { deadlineAlerts } from "./alerts/deadlineAlerts";
import { paymentAlerts } from "./alerts/paymentAlerts";
import { reserveAlerts } from "./alerts/reserveAlerts";
import { statementAlerts } from "./alerts/statementAlerts";
import { thresholdAlerts } from "./alerts/thresholdAlerts";
import { weeklyAlerts } from "./alerts/weeklyAlert";

export function evaluateAlerts({ clock, prefs, sources }: AlertsInput): AlertItem[] {
  const { alerts } = prefs;
  return [
    ...(alerts.deadline ? deadlineAlerts(sources.deadlines) : []),
    ...(alerts.payment_overdue ? paymentAlerts(sources.overdueEntries) : []),
    ...(alerts.statement_missing ? statementAlerts(sources.missingStatements) : []),
    ...(alerts.reserve_low ? reserveAlerts(sources.reserve, clock) : []),
    ...(alerts.threshold ? thresholdAlerts(sources.checks, clock) : []),
    ...(alerts.weekly_summary ? weeklyAlerts(sources, clock) : []),
  ];
}
