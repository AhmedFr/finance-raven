import type { AccountMove, Envelope, ProposedTransfer } from "./caisses.types";
import { fromCents, toCents } from "./cents";

export function receiptMoves(
  lines: Array<{ envelopeId: string; amount: number }>,
  envelopes: Envelope[],
  receivingAccountId: string | null,
): AccountMove[] {
  const byId = new Map(envelopes.map((e) => [e.id, e]));
  const moves: AccountMove[] = [];
  for (const line of lines) {
    const envelope = byId.get(line.envelopeId);
    if (!envelope || !(line.amount > 0)) continue;
    moves.push({ envelopeId: envelope.id, fromAccountId: receivingAccountId, toAccountId: envelope.accountId, amount: line.amount });
  }
  return moves;
}

export function taxPaymentMoves(amount: number, reserve: Envelope, paymentAccountId: string | null): AccountMove[] {
  return [{ envelopeId: reserve.id, fromAccountId: reserve.accountId, toAccountId: paymentAccountId, amount: Math.abs(amount) }];
}

export function groupTransfers(moves: AccountMove[], knownAccountIds?: ReadonlySet<string>): ProposedTransfer[] {
  const groups = new Map<string, { transfer: ProposedTransfer; cents: number }>();
  for (const move of moves) {
    const { fromAccountId: from, toAccountId: to } = move;
    const cents = toCents(move.amount);
    if (from === null || to === null || from === to || cents <= 0) continue;
    if (knownAccountIds && !(knownAccountIds.has(from) && knownAccountIds.has(to))) continue;
    const key = `${from}\u0000${to}`;
    const group = groups.get(key) ?? { transfer: { fromAccountId: from, toAccountId: to, amount: 0, envelopeIds: [] }, cents: 0 };
    group.cents += cents;
    if (!group.transfer.envelopeIds.includes(move.envelopeId)) group.transfer.envelopeIds.push(move.envelopeId);
    groups.set(key, group);
  }
  return [...groups.values()].map(({ transfer, cents }) => ({ ...transfer, amount: fromCents(cents) }));
}
