import type { ExitYear } from "../../../domain/exit/exit.types";
import type { ProExpensesYear } from "../../../domain/expenses/expenses.types";
import { formatEur, formatPct } from "../../../domain/format/format";
import type { Assumption, BestSplit, Range, StatusResult } from "../../../domain/statuses/statuses.types";

export const formatRange = (r: Range): string => `${formatEur(r.low)} à ${formatEur(r.high)}`;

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

export function formatDifference(difference: number): string {
  return `${difference < 0 ? "-" : "+"} ${formatEur(Math.abs(difference))}`;
}

export const splitGain = ({ result }: BestSplit, current: number): number => Math.max(0, result.netInPocket.mid - current);

export function splitSentence(best: BestSplit, current: number): string {
  const shares = `${formatPct(best.salaryShare)} en rémunération, ${formatPct(best.dividendShare)} en dividendes`;
  const gain = splitGain(best, current);
  const verdict = gain === 0 ? "tes parts sont déjà les meilleures" : `${formatEur(gain)} de plus qu'avec tes parts`;
  return `Meilleure répartition : ${shares}, net ${formatEur(best.result.netInPocket.mid)}, ${verdict}.`;
}
