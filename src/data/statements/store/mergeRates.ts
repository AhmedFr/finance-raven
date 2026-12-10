import type { EcbRate } from "../../../domain/fx/rates.types";
import type { DateRange } from "../statementsStore.types";

export function mergeRates(current: EcbRate[], incoming: EcbRate[]): EcbRate[] {
  const byKey = new Map(current.map((r) => [`${r.date}|${r.currency}`, r]));
  for (const rate of incoming) byKey.set(`${rate.date}|${rate.currency}`, rate);
  return [...byKey.values()];
}

export function covers(range: DateRange | null, from: string, to: string): boolean {
  return range !== null && range.from <= from && range.to >= to;
}

export function extend(range: DateRange | null, from: string, to: string): DateRange {
  if (!range) return { from, to };
  return { from: from < range.from ? from : range.from, to: to > range.to ? to : range.to };
}
