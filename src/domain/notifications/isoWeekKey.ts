import { parseIso } from "../dates/dates";

export function isoWeekKey(date: string): string {
  const { y, m, d } = parseIso(date);
  const target = new Date(Date.UTC(y, m - 1, d));
  const day = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - day);
  const yearStart = Date.UTC(target.getUTCFullYear(), 0, 1);
  const week = Math.ceil(((target.getTime() - yearStart) / 86_400_000 + 1) / 7);
  return `${target.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}
