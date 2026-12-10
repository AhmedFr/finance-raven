import type { Check } from "../../checks/checks.types";
import type { AlertItem, NotificationClock } from "../notifications.types";
import { yearOf } from "../../dates/dates";

export function thresholdAlerts(checks: Check[], clock: NotificationClock): AlertItem[] {
  return checks.map((c) => ({
    key: `threshold:${c.id}:${yearOf(clock.date)}:${c.tone}`,
    kind: "threshold",
    title: c.title,
    body: c.body,
    url: "/impots",
    date: clock.date,
  }));
}
