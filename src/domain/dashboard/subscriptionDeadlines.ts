import type { Deadline, DeadlinesInput } from "./dashboard.types";
import { formatDay } from "../format/format";

export function subscriptionDeadlines(input: DeadlinesInput, windowEnd: string): Deadline[] {
  const out: Deadline[] = [];
  for (const c of input.subscriptionChanges) {
    if (c.date < input.today || c.date > windowEnd) continue;
    if (c.kind === "price") {
      out.push({
        id: `subscription-price-${c.subscriptionId}-${c.date}`, kind: "subscription", date: c.date, overdue: false,
        title: `${c.label} : nouveau tarif`, amount: c.next.amount,
        detail: `Le nouveau tarif s'applique à partir du ${formatDay(c.effectiveDate)}.`,
      });
    } else {
      out.push({
        id: `subscription-cancel-${c.subscriptionId}-${c.date}`, kind: "subscription", date: c.date, overdue: false,
        title: `Fin de ${c.label}`, amount: null,
        detail: `L'abonnement s'arrête le ${formatDay(c.date)}.`,
      });
    }
  }
  return out;
}
