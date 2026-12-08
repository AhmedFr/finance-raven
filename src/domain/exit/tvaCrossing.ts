import type { ExitCalendarInput } from "./exit.types";
import { eurOf } from "../ledger/ledger";
import { endOfMonthIso, fromMonthIndex, yearOf } from "../dates/dates";
import { capKindOfNature, natureOfSource } from "../activities/activities";

export interface TvaProgress {
  caFR: number;
  caServicesFR: number;
  crossing: (threshold: number) => string | null;
  servicesCrossing: (threshold: number) => string | null;
}

interface TvaEvent {
  date: string;
  eur: number;
  services: boolean;
}

function firstCrossing(events: TvaEvent[], threshold: number): string | null {
  let cumulative = 0;
  for (const e of events) {
    cumulative += e.eur;
    if (cumulative > threshold) return e.date;
  }
  return null;
}

export function tvaProgress(input: ExitCalendarInput, year: number): TvaProgress {
  const { profile, activities } = input;
  const isServices = (sourceId: string) => capKindOfNature(natureOfSource(sourceId, activities, profile)) === "services";
  const events: TvaEvent[] = [];
  for (const e of input.entries) {
    if (e.zone === "FR" && yearOf(e.date) === year) {
      events.push({ date: e.date, eur: eurOf(e, profile), services: isServices(e.sourceId) });
    }
  }
  for (const r of input.receipts) {
    if (r.zone === "FR" && fromMonthIndex(r.receiptMonthIndex).y === year) {
      events.push({ date: endOfMonthIso(r.receiptMonthIndex), eur: r.eur, services: isServices(r.sourceId) });
    }
  }
  events.sort((a, b) => a.date.localeCompare(b.date));
  const servicesEvents = events.filter((e) => e.services);
  return {
    caFR: events.reduce((sum, e) => sum + e.eur, 0),
    caServicesFR: servicesEvents.reduce((sum, e) => sum + e.eur, 0),
    crossing: (threshold) => firstCrossing(events, threshold),
    servicesCrossing: (threshold) => firstCrossing(servicesEvents, threshold),
  };
}
