import type { ExpenseLinkSuggestion } from "../../domain/expenseLinks/expenseLinks.types";
import { expenseRef } from "../../domain/expenseLinks";
import { useAppStore } from "../../store/appStore";
import { assertLinkable } from "./assertLinkable";
import { findTransaction, patchTransactions } from "./patchTransactions";

function targetCategory(s: ExpenseLinkSuggestion): string | null {
  const { expenses, budget } = useAppStore.getState();
  const id = s.kind === "purchase"
    ? expenses.purchases.find((p) => p.id === s.targetId)?.categoryId
    : expenses.subscriptions.find((x) => x.id === s.targetId)?.categoryId;
  return id && budget.categories.some((c) => c.id === id) ? id : null;
}

export async function confirmExpenseLink(s: ExpenseLinkSuggestion): Promise<void> {
  const tx = findTransaction(s.transactionId);
  assertLinkable(tx);
  const categoryId = tx.categoryId === null ? targetCategory(s) : null;
  await patchTransactions([{
    id: tx.id,
    patch: { expenseRef: expenseRef(s.kind, s.targetId), ...(categoryId ? { categoryId, categoryRuleId: null } : {}) },
  }]);
  if (s.kind === "purchase") useAppStore.getState().updatePurchase(s.targetId, { date: tx.date });
}
