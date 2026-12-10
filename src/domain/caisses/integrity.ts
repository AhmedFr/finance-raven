import type { CaissesData } from "./caisses.types";

export function hasOrphanCaisses(data: CaissesData): boolean {
  const known = new Set(data.envelopes.map((e) => e.id));
  if (data.allocations.some((a) => !known.has(a.envelopeId))) return true;
  return data.rule.steps.some((step) =>
    step.kind === "remainder" ? step.shares.some((s) => !known.has(s.envelopeId)) : !known.has(step.envelopeId),
  );
}
