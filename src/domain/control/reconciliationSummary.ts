import type { Entry } from "../model.types";
import type { Transaction } from "../statements/statements.types";
import type { ReconciliationSummary } from "./control.types";

export function reconciliationSummary(entries: Entry[], transactions: Transaction[]): ReconciliationSummary {
  const linked = new Set<string>();
  for (const tx of transactions) if (tx.entryId !== null) linked.add(tx.entryId);
  const received = entries.filter((e) => e.status === "recu");
  const unreconciled = received.filter((e) => !linked.has(e.id));
  const reconciled = received.length - unreconciled.length;
  return { received: received.length, reconciled, share: received.length === 0 ? 1 : reconciled / received.length, unreconciled };
}
