import type { Deadline } from "../../../domain/dashboard";
import { MONTHS_LONG } from "./EcheancesScreen.constants";
import { parseIso } from "../../../domain/dates/dates";
import type { DeadlineGroup } from "./EcheancesScreen.types";

export const OVERDUE_GROUP_KEY = "overdue";

export function groupDeadlines(deadlines: Deadline[]): DeadlineGroup[] {
  const groups: DeadlineGroup[] = [];
  const overdue = deadlines.filter((d) => d.overdue);
  if (overdue.length > 0) groups.push({ key: OVERDUE_GROUP_KEY, label: "En retard", deadlines: overdue });
  for (const d of deadlines.filter((x) => !x.overdue)) {
    const key = d.date.slice(0, 7);
    const last = groups[groups.length - 1];
    if (last && last.key === key) {
      last.deadlines.push(d);
      continue;
    }
    const { y, m } = parseIso(d.date);
    groups.push({ key, label: `${MONTHS_LONG[m - 1]} ${y}`, deadlines: [d] });
  }
  return groups;
}
