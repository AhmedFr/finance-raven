import { applySplit, envelopeBalances, type CaissesData } from "../../../domain/caisses";
import type { EditableLine } from "./proposal.types";

export function buildReceiptProposal(gross: number, caisses: CaissesData): EditableLine[] {
  const balances = envelopeBalances(caisses.envelopes, caisses.allocations);
  const { lines } = applySplit({ gross, rule: caisses.rule, envelopes: caisses.envelopes, balances });
  return lines.map((line) => ({
    envelopeId: line.envelopeId,
    label: caisses.envelopes.find((e) => e.id === line.envelopeId)?.label ?? "",
    amount: line.amount,
  }));
}
