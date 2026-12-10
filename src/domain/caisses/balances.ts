import type { Allocation, Envelope } from "./caisses.types";
import { fromCents, toCents } from "./cents";

export function envelopeBalances(envelopes: Envelope[], allocations: Allocation[]): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const e of envelopes) totals[e.id] = 0;
  for (const a of allocations) if (a.envelopeId in totals) totals[a.envelopeId] += toCents(a.amount);
  const result: Record<string, number> = {};
  for (const id of Object.keys(totals)) result[id] = fromCents(totals[id]);
  return result;
}

export function totalAllocated(allocations: Allocation[]): number {
  return fromCents(allocations.reduce((sum, a) => sum + toCents(a.amount), 0));
}
