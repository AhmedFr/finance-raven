import type { RateLookup } from "../fx/rates.types";
import type { Transaction, TransferDetection, TransferLink } from "./statements.types";
import { AUTO_TRANSFER, MANUAL_TRANSFER } from "./statements.constants";
import { compareFit, transferFit, type TransferFit } from "./transferMatch";

interface Pair {
  out: Transaction;
  inn: Transaction;
  fit: TransferFit;
}

function listPairs(newTransactions: Transaction[], existing: Transaction[], rates: RateLookup): Pair[] {
  const fresh = new Set(newTransactions.map((t) => t.id));
  const all = [...existing, ...newTransactions];
  const outs = all.filter((t) => t.amount < 0);
  const ins = all.filter((t) => t.amount > 0);
  const pairs: Pair[] = [];
  for (const out of outs) {
    for (const inn of ins) {
      if (!fresh.has(out.id) && !fresh.has(inn.id)) continue;
      const fit = transferFit(out, inn, rates, AUTO_TRANSFER);
      if (fit) pairs.push({ out, inn, fit });
    }
  }
  return pairs.sort((a, b) => compareFit(a.fit, b.fit));
}

export function detectTransfers(newTransactions: Transaction[], existing: Transaction[], rates: RateLookup, newId: () => string): TransferDetection {
  const pairIds = new Map<string, string>();
  let pairCount = 0;
  for (const { out, inn } of listPairs(newTransactions, existing, rates)) {
    if (pairIds.has(out.id) || pairIds.has(inn.id)) continue;
    const pairId = newId();
    pairIds.set(out.id, pairId);
    pairIds.set(inn.id, pairId);
    pairCount += 1;
  }
  const transactions = newTransactions.map((t) => (pairIds.has(t.id) ? { ...t, transferPairId: pairIds.get(t.id) as string } : t));
  const fresh = new Set(newTransactions.map((t) => t.id));
  const transferLinks: TransferLink[] = [...pairIds].filter(([id]) => !fresh.has(id)).map(([transactionId, transferPairId]) => ({ transactionId, transferPairId }));
  return { transactions, transferLinks, pairCount };
}

export function transferCandidates(tx: Transaction, all: Transaction[], rates: RateLookup): Transaction[] {
  const scored: { other: Transaction; fit: TransferFit }[] = [];
  for (const other of all) {
    const fit = tx.amount < 0 ? transferFit(tx, other, rates, MANUAL_TRANSFER) : transferFit(other, tx, rates, MANUAL_TRANSFER);
    if (fit) scored.push({ other, fit });
  }
  return scored.sort((a, b) => compareFit(a.fit, b.fit)).map((s) => s.other);
}
