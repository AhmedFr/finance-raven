import type { ReserveStatus } from "./caisses.types";
import { CENT_TOLERANCE, fromCents, toCents } from "./cents";

export function reserveStatus(balance: number, due: number, envelopeId: string): ReserveStatus {
  const shortfall = Math.max(0, toCents(due) - toCents(balance));
  return {
    envelopeId,
    balance,
    due,
    shortfall: fromCents(shortfall),
    level: shortfall > toCents(CENT_TOLERANCE) ? "low" : "ok",
  };
}
