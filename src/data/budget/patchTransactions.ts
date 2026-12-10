import type { TransactionPatch } from "../../domain/statements/statements.types";
import { useStatementsStore } from "../statements/statementsStore";

export function patchTransactions(patches: TransactionPatch[]): Promise<void> {
  return useStatementsStore.getState().patchTransactions(patches);
}

export function findTransaction(id: string) {
  const found = useStatementsStore.getState().transactions.find((t) => t.id === id);
  if (!found) throw new Error("Transaction introuvable.");
  return found;
}
