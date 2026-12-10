import type { Deadline, DeadlinesInput } from "./dashboard.types";
import { IR_BALANCE_MONTH_DAY } from "./dashboard.constants";

export function irDeadlines(input: DeadlinesInput, windowEnd: string): Deadline[] {
  if (input.versementLiberatoire) return [];
  const out: Deadline[] = [];
  for (const { year, amount } of input.irYears) {
    const date = `${year + 1}-${IR_BALANCE_MONTH_DAY}`;
    const overdue = date < input.today;
    if (!overdue && date > windowEnd) continue;
    out.push({
      id: `ir-${year}`, kind: "ir", date, amount, overdue,
      title: `Impôt sur le revenu ${year}`,
      detail: `Déclaré en mai ${year + 1}, prélevé à partir de septembre ${year + 1}.`,
    });
  }
  return out;
}
