import type { AlertItem } from "./notifications.types";

export function selectUnsent(alerts: AlertItem[], sent: ReadonlySet<string>): AlertItem[] {
  const seen = new Set<string>();
  return alerts.filter((a) => {
    if (sent.has(a.key) || seen.has(a.key)) return false;
    seen.add(a.key);
    return true;
  });
}
