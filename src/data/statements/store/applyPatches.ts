import type { Transaction, TransactionPatch } from "../../../domain/statements/statements.types";

export function applyPatches(transactions: Transaction[], patches: TransactionPatch[]): Transaction[] {
  const byId = new Map(patches.map((p) => [p.id, p.patch]));
  return transactions.map((t) => (byId.has(t.id) ? { ...t, ...byId.get(t.id) } : t));
}
