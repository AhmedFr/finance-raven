import { parseIso } from "../../dates/dates";
import { MONTHS_SHORT } from "../../format/format";

export function dayMonth(iso: string): string {
  const { m, d } = parseIso(iso);
  return `${d} ${MONTHS_SHORT[m - 1]}`;
}
