import {
  groupTransfers,
  receiptMoves,
  reserveEnvelope,
  taxPaymentMoves,
  type CaissesData,
  type ProposedTransfer,
} from "../../../domain/caisses";
import type { ProposalSubject } from "./proposal.types";

interface AmountLine {
  envelopeId: string;
  amount: number;
}

export function proposalTransfers(
  subject: ProposalSubject,
  lines: AmountLine[],
  caisses: CaissesData,
  accountId: string | null,
  knownAccountIds: ReadonlySet<string>,
): ProposedTransfer[] {
  if (subject.request.kind === "receipt") {
    return groupTransfers(receiptMoves(lines, caisses.envelopes, accountId), knownAccountIds);
  }
  const reserve = reserveEnvelope(caisses.envelopes);
  const amount = lines.reduce((sum, line) => sum + line.amount, 0);
  return reserve ? groupTransfers(taxPaymentMoves(amount, reserve, accountId), knownAccountIds) : [];
}
