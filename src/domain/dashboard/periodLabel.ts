import type { UrssafPeriod } from "../urssaf/urssaf.types";
import { formatDay, formatMonth } from "../format/format";

export function urssafPeriodLabel(p: UrssafPeriod, creationDate?: string): string {
  if (p.startI === p.endI && !p.first) return formatMonth(p.startI);
  const start = p.first && creationDate ? formatDay(creationDate) : formatMonth(p.startI);
  return `${start} → ${formatMonth(p.endI)}`;
}
