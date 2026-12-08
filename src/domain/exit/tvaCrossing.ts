import type { ExitCalendarInput } from "./exit.types";
import { eurOf } from "../ledger/ledger";
import { endOfMonthIso, fromMonthIndex, yearOf } from "../dates/dates";

export interface TvaProgress {
  caFR: number;
  crossing: (threshold: number) => string | null;
}

export function tvaProgress(input: ExitCalendarInput, year: number): TvaProgress {
  const events: Array<{ date: string; eur: number }> = [];
  for (const e of input.entries) {
    if (e.zone === "FR" && yearOf(e.date) === year) events.push({ date: e.date, eur: eurOf(e, input.profile) });
  }
  for (const r of input.receipts) {
    if (r.zone === "FR" && fromMonthIndex(r.receiptMonthIndex).y === year) {
      events.push({ date: endOfMonthIso(r.receiptMonthIndex), eur: r.eur });
    }
  }
  events.sort((a, b) => a.date.localeCompare(b.date));
  const caFR = events.reduce((sum, e) => sum + e.eur, 0);
  const crossing = (threshold: number) => {
    let cumulative = 0;
    for (const e of events) {
      cumulative += e.eur;
      if (cumulative > threshold) return e.date;
    }
    return null;
  };
  return { caFR, crossing };
}
