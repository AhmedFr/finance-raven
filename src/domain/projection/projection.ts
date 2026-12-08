import type { Currency, ProjectionSegment } from "../model.types";
import type { ProjectedReceipt, ProjectionInput } from "./projection.types";
import { daysBetween, fromMonthIndex, lastDayOfMonth, monthIndexOfIso, toIso } from "../dates/dates";

export function segmentAmountForMonth(segment: ProjectionSegment, monthIndex: number): number {
  const { y, m } = fromMonthIndex(monthIndex);
  const monthDays = lastDayOfMonth(y, m);
  const monthStart = toIso(y, m, 1);
  const monthEnd = toIso(y, m, monthDays);
  const start = segment.from > monthStart ? segment.from : monthStart;
  const end = segment.to !== null && segment.to < monthEnd ? segment.to : monthEnd;
  if (end < start) return 0;
  const covered = daysBetween(start, end) + 1;
  return (segment.monthlyAmount * covered) / monthDays;
}

export function projectReceipts(input: ProjectionInput): ProjectedReceipt[] {
  const { projections, sources, entries, profile, today, untilMonthIndex } = input;
  const todayMonth = monthIndexOfIso(today);
  const out: ProjectedReceipt[] = [];

  for (const projection of projections) {
    const source = sources.find((s) => s.id === projection.sourceId);
    if (!source || projection.segments.length === 0) continue;
    const lag = projection.lagMonths;
    const taken = new Set(entries.filter((e) => e.sourceId === source.id).map((e) => monthIndexOfIso(e.date)));
    const firstWork = Math.min(...projection.segments.map((s) => monthIndexOfIso(s.from)));
    const lastWork = untilMonthIndex - lag;
    const byKey = new Map<string, ProjectedReceipt>();

    for (let work = firstWork; work <= lastWork; work += 1) {
      const receipt = work + lag;
      if (receipt < todayMonth || taken.has(receipt)) continue;
      for (const segment of projection.segments) {
        const amount = segmentAmountForMonth(segment, work);
        if (amount <= 0) continue;
        const key = `${receipt}:${segment.currency}`;
        const known = byKey.get(key);
        if (known) {
          known.amount += amount;
          if (!known.workMonthIndexes.includes(work)) known.workMonthIndexes.push(work);
        } else {
          byKey.set(key, {
            sourceId: source.id, receiptMonthIndex: receipt, workMonthIndexes: [work], amount,
            currency: segment.currency, eur: 0, zone: source.zone,
          });
        }
      }
    }
    for (const r of byKey.values()) {
      r.eur = r.amount * fxRate(r.currency, profile.fxToEur);
      out.push(r);
    }
  }
  return out.sort((a, b) => a.receiptMonthIndex - b.receiptMonthIndex || a.sourceId.localeCompare(b.sourceId));
}

function fxRate(currency: Currency, fx: Record<string, number>): number {
  return currency === "EUR" ? 1 : (fx[currency] ?? 1);
}
