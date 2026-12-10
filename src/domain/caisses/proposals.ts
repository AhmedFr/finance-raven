import type { Allocation, PendingInput, ProposalRequest } from "./caisses.types";
import { reserveEnvelope } from "./sortEnvelopes";

export function proposalKey(request: ProposalRequest): string {
  if (request.kind === "tax_payment") return `tax:tx:${request.transactionId}`;
  return request.transactionId !== null ? `receipt:tx:${request.transactionId}` : `receipt:entry:${request.entryId}`;
}

export function hasAllocationFor(request: ProposalRequest, allocations: Allocation[]): boolean {
  if (request.kind === "tax_payment") {
    return allocations.some((a) => a.transactionId === request.transactionId && a.origin === "tax_payment");
  }
  if (request.transactionId !== null) {
    return allocations.some((a) => a.transactionId === request.transactionId && a.origin === "split");
  }
  return allocations.some((a) => a.entryId === request.entryId && a.origin === "split");
}

export function pendingProposals({ caisses, entries, transactions }: PendingInput): ProposalRequest[] {
  if (caisses.setupAt === null) return [];
  const from = caisses.trackFrom ?? caisses.setupAt;
  const found: Array<{ date: string; request: ProposalRequest }> = [];
  for (const t of transactions) {
    if (t.entryId !== null && t.amount > 0 && t.transferPairId === null && t.date >= from) {
      found.push({ date: t.date, request: { kind: "receipt", entryId: t.entryId, transactionId: t.id } });
    }
  }
  const linked = new Set(transactions.map((t) => t.entryId).filter((id): id is string => id !== null));
  for (const e of entries) {
    if (e.status === "recu" && e.date >= from && !linked.has(e.id)) {
      found.push({ date: e.date, request: { kind: "receipt", entryId: e.id, transactionId: null } });
    }
  }
  if (reserveEnvelope(caisses.envelopes)) {
    for (const t of transactions) {
      if (t.taxPaymentRef !== null && t.date >= from) {
        found.push({ date: t.date, request: { kind: "tax_payment", transactionId: t.id, ref: t.taxPaymentRef } });
      }
    }
  }
  const dismissed = new Set(caisses.dismissed);
  return found
    .map((f, index) => ({ ...f, index }))
    .filter((f) => !hasAllocationFor(f.request, caisses.allocations) && !dismissed.has(proposalKey(f.request)))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.index - b.index))
    .map((f) => f.request);
}
