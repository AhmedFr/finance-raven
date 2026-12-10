import type { Deadline, DeadlinesInput } from "./dashboard.types";
import { urssafPeriodLabel } from "./periodLabel";
import { formatDay } from "../format/format";

export function urssafDeadlines(input: DeadlinesInput, windowEnd: string): Deadline[] {
  const out: Deadline[] = [];
  for (const p of input.urssafPeriods) {
    if (!(p.amount > 0) || input.paid.urssaf[p.key]) continue;
    const overdue = p.due < input.today;
    if (!overdue && p.due > windowEnd) continue;
    out.push({
      id: `urssaf-${p.key}`, kind: "urssaf", date: p.due, amount: p.amount, overdue,
      title: `URSSAF ${urssafPeriodLabel(p, input.creationDate)}`,
      detail: `Déclaration et paiement avant le ${formatDay(p.due)}.`,
    });
  }
  return out;
}
