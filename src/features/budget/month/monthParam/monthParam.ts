import { monthOf } from "../../../../domain/budget";
import { todayIso } from "../../../../domain/dates/dates";

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export function resolveMonth(raw: string | null, today: string = todayIso()): string {
  return raw !== null && MONTH_PATTERN.test(raw) ? raw : monthOf(today);
}

export function monthLabel(month: string): string {
  const [year, m] = month.split("-").map(Number);
  return new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(new Date(year, m - 1, 1));
}
