import type { CaissesData, ReserveStatus } from "../../caisses/caisses.types";
import { envelopeBalances, reserveEnvelope, reserveStatus } from "../../caisses";

export function reserveSource(caisses: CaissesData, keepAsideTotal: number): ReserveStatus | null {
  if (caisses.setupAt === null) return null;
  const env = reserveEnvelope(caisses.envelopes);
  if (!env) return null;
  const balance = envelopeBalances(caisses.envelopes, caisses.allocations)[env.id] ?? 0;
  return reserveStatus(balance, keepAsideTotal, env.id);
}
