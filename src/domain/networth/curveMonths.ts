import type { CurveInput } from "./networth.types";
import { endOfMonthIso, fromMonthIndex, monthIndexOfIso, toIso } from "../dates/dates";

export function earliestDate(input: CurveInput): string | null {
  const dates: string[] = [
    ...input.balances.map((b) => b.date),
    ...input.accounts.flatMap((a) => (a.openingBalance ? [a.openingBalance.date] : [])),
    ...input.assets.flatMap((a) => a.valueHistory.map((v) => v.date)),
    ...input.debts.map((d) => d.startDate),
  ];
  return dates.length === 0 ? null : dates.reduce((min, d) => (d < min ? d : min));
}

export function monthKey(index: number): string {
  const { y, m } = fromMonthIndex(index);
  return toIso(y, m, 1).slice(0, 7);
}

export function curveMonthIndexes(first: string, asOf: string, maxMonths: number): number[] {
  const start = monthIndexOfIso(first);
  const end = monthIndexOfIso(asOf);
  if (start > end) return [];
  const from = Math.max(start, end - maxMonths + 1);
  return Array.from({ length: end - from + 1 }, (_, i) => from + i);
}

export function monthDate(index: number, asOf: string): string {
  return index === monthIndexOfIso(asOf) ? asOf : endOfMonthIso(index);
}
