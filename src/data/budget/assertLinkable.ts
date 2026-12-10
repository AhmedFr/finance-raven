import { parseExpenseRef } from "../../domain/expenseLinks";
import type { Transaction } from "../../domain/statements/statements.types";
import { useAppStore } from "../../store/appStore";

function targetExists(ref: string): boolean {
  const parts = parseExpenseRef(ref);
  if (!parts) return false;
  const { expenses } = useAppStore.getState();
  return parts.kind === "purchase"
    ? expenses.purchases.some((p) => p.id === parts.targetId)
    : expenses.subscriptions.some((s) => s.id === parts.targetId);
}

export function assertLinkable(tx: Transaction): void {
  if (tx.transferPairId !== null) throw new Error("Un virement ne peut pas être lié à une dépense.");
  if (!(tx.amount < 0)) throw new Error("Seule une sortie d'argent peut être liée à une dépense.");
  if (tx.expenseRef !== null && targetExists(tx.expenseRef)) throw new Error("Cette transaction est déjà liée à une dépense.");
}
