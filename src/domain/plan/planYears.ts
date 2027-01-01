import { yearOf } from "../dates/dates";
import type { Entry } from "../model.types";

const YEARS_AHEAD = 3;

export function planYears(creationDate: string, entries: Entry[], today: string): number[] {
  const years = new Set(entries.map((e) => yearOf(e.date)));
  const last = yearOf(today) + YEARS_AHEAD;
  for (let year = yearOf(creationDate); year <= last; year += 1) years.add(year);
  return [...years].sort((a, b) => a - b);
}
