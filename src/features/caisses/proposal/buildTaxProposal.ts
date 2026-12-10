import { reserveEnvelope, type CaissesData } from "../../../domain/caisses";
import type { EditableLine } from "./proposal.types";

export function buildTaxProposal(amount: number, caisses: CaissesData): EditableLine[] {
  const reserve = reserveEnvelope(caisses.envelopes);
  return reserve ? [{ envelopeId: reserve.id, label: reserve.label, amount }] : [];
}
