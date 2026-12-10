import type { ExitYear } from "../../../domain/exit/exit.types";
import type { ProExpensesYear } from "../../../domain/expenses/expenses.types";
import { formatEur } from "../../../domain/format/format";
import type { Assumption, Range, StatusResult } from "../../../domain/statuses/statuses.types";

export const formatRange = (r: Range): string => `${formatEur(r.low)} à ${formatEur(r.high)}`;

export function bestOption(results: StatusResult[]): StatusResult["option"] | null {
  const available = results.filter((r) => r.available);
  if (available.length === 0) return null;
  return available.reduce((best, r) => (r.netInPocket.mid > best.netInPocket.mid ? r : best)).option;
}

export function distinctAssumptions(results: StatusResult[]): Assumption[] {
  const seen = new Map<string, Assumption>();
  for (const a of results.flatMap((r) => r.assumptions)) if (!seen.has(a.id)) seen.set(a.id, a);
  return [...seen.values()];
}

export function calendarHint(year: ExitYear | undefined): string {
  if (!year) return "Calendrier : aucun encaissement pour cette année.";
  const split = `réel ${formatEur(year.caReal)}, prévu ${formatEur(year.caPlanned)}, projeté ${formatEur(year.caProjected)}`;
  return `Calendrier : ${formatEur(year.caTotal)} (${split})`;
}

export function chargesHint(c: { manual: number; pro: ProExpensesYear }): string {
  return `Par défaut : charges du dossier ${formatEur(c.manual)} + dépenses pro ${formatEur(c.pro.total)}`;
}

export function defaultYear(years: number[], today: string): number {
  const current = Number(today.slice(0, 4));
  return years.includes(current) ? current : years[0] ?? current;
}
