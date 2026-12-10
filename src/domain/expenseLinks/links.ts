import type { Transaction } from "../statements/statements.types";
import { monthOf } from "../budget/months";
import type { ExpensesData } from "../expenses/expenses.types";
import { parseExpenseRef } from "./expenseRef";

export function linkedPurchaseIds(transactions: readonly Transaction[]): Set<string> {
  const ids = new Set<string>();
  for (const tx of transactions) {
    const parts = tx.expenseRef === null ? null : parseExpenseRef(tx.expenseRef);
    if (parts?.kind === "purchase") ids.add(parts.targetId);
  }
  return ids;
}

export function paidSubscriptionIds(transactions: readonly Transaction[], month: string): Set<string> {
  const ids = new Set<string>();
  for (const tx of transactions) {
    if (monthOf(tx.date) !== month) continue;
    const parts = tx.expenseRef === null ? null : parseExpenseRef(tx.expenseRef);
    if (parts?.kind === "subscription") ids.add(parts.targetId);
  }
  return ids;
}

export function linkedSubscriptionMonths(transactions: readonly Transaction[]): Set<string> {
  const keys = new Set<string>();
  for (const tx of transactions) {
    const parts = tx.expenseRef === null ? null : parseExpenseRef(tx.expenseRef);
    if (parts?.kind === "subscription") keys.add(`${parts.targetId}:${monthOf(tx.date)}`);
  }
  return keys;
}

export function withoutDanglingRefs(transactions: readonly Transaction[], expenses: ExpensesData): Transaction[] {
  const purchases = new Set(expenses.purchases.map((p) => p.id));
  const subscriptions = new Set(expenses.subscriptions.map((s) => s.id));
  return transactions.map((tx) => {
    const parts = tx.expenseRef === null ? null : parseExpenseRef(tx.expenseRef);
    if (!parts) return tx;
    const known = parts.kind === "purchase" ? purchases.has(parts.targetId) : subscriptions.has(parts.targetId);
    return known ? tx : { ...tx, expenseRef: null };
  });
}
