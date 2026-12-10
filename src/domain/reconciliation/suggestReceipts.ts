import type { Entry } from "../model.types";
import type { Transaction } from "../statements/statements.types";
import { buildReceipt, scoreReceipt } from "./receiptMatch";
import type { ReceiptSuggestion, ReconciliationInput } from "./reconciliation.types";

interface Scored {
  tx: Transaction;
  entry: Entry;
  score: number;
}

export function suggestReceipts(input: ReconciliationInput): ReceiptSuggestion[] {
  const proAccounts = new Set(input.accounts.filter((a) => a.scope === "pro").map((a) => a.id));
  const linked = new Set(input.transactions.map((t) => t.entryId).filter((id): id is string => id !== null));
  const txs = input.transactions.filter((t) => proAccounts.has(t.accountId) && t.amount > 0 && !t.transferPairId && !t.entryId);
  const entries = input.entries.filter((e) => e.status === "prevu" && !linked.has(e.id));
  const scored: Scored[] = [];
  for (const tx of txs) {
    for (const entry of entries) {
      const score = scoreReceipt(tx, entry, input);
      if (score !== null) scored.push({ tx, entry, score });
    }
  }
  scored.sort((a, b) => b.score - a.score || a.tx.id.localeCompare(b.tx.id) || a.entry.id.localeCompare(b.entry.id));
  const usedTx = new Set<string>();
  const usedEntry = new Set<string>();
  const result: ReceiptSuggestion[] = [];
  for (const { tx, entry, score } of scored) {
    if (usedTx.has(tx.id) || usedEntry.has(entry.id)) continue;
    usedTx.add(tx.id);
    usedEntry.add(entry.id);
    result.push(buildReceipt(tx, entry, score, input.rates));
  }
  return result;
}
