import { hasAllocationFor, isRuleEmpty, reserveEnvelope, type ProposalRequest } from "../../../domain/caisses";
import { useAppStore } from "../../../store/appStore";
import { useProposalStore } from "./proposalStore";

export function requestProposal(request: ProposalRequest): void {
  const { caisses } = useAppStore.getState();
  if (caisses.setupAt === null) return;
  if (hasAllocationFor(request, caisses.allocations)) return;
  if (request.kind === "receipt" && isRuleEmpty(caisses.rule)) return;
  if (request.kind === "tax_payment" && reserveEnvelope(caisses.envelopes) === null) return;
  useProposalStore.getState().open(request);
}
