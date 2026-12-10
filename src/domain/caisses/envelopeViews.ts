import type { Allocation, Envelope, EnvelopeView } from "./caisses.types";
import { envelopeBalances } from "./balances";
import { projectGoal } from "./projectGoal";
import { sortEnvelopes } from "./sortEnvelopes";

export function envelopeViews(envelopes: Envelope[], allocations: Allocation[], today: string): EnvelopeView[] {
  const balances = envelopeBalances(envelopes, allocations);
  return sortEnvelopes(envelopes).map((envelope) => {
    const balance = balances[envelope.id] ?? 0;
    const own = allocations.filter((a) => a.envelopeId === envelope.id);
    return {
      envelope,
      balance,
      progress: envelope.goal ? balance / envelope.goal : null,
      projection: projectGoal({ goal: envelope.goal, balance, allocations: own, today }),
    };
  });
}
