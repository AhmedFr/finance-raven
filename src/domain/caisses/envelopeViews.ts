import type { Allocation, Envelope, EnvelopeView, GoalProjection } from "./caisses.types";
import { envelopeBalances } from "./balances";
import { projectGoal } from "./projectGoal";
import { sortEnvelopes } from "./sortEnvelopes";
import type { GoalForecast } from "./splitRun.types";

function fromReceipts(envelope: Envelope, pace: GoalProjection, future: GoalForecast | null): GoalProjection {
  if (!future || envelope.goal === null || pace.reached) return pace;
  const date = future.run.goalDates[envelope.id] ?? null;
  if (date !== null) return { ...pace, date, basis: "receipts", until: null };
  if (future.hasProjections && (future.run.given[envelope.id] ?? 0) > 0) {
    return { ...pace, date: null, basis: "receipts", until: future.until };
  }
  return pace;
}

export function envelopeViews(
  envelopes: Envelope[],
  allocations: Allocation[],
  today: string,
  future: GoalForecast | null = null,
): EnvelopeView[] {
  const balances = envelopeBalances(envelopes, allocations);
  return sortEnvelopes(envelopes).map((envelope) => {
    const balance = balances[envelope.id] ?? 0;
    const own = allocations.filter((a) => a.envelopeId === envelope.id);
    return {
      envelope,
      balance,
      progress: envelope.goal ? balance / envelope.goal : null,
      projection: fromReceipts(envelope, projectGoal({ goal: envelope.goal, balance, allocations: own, today }), future),
    };
  });
}
