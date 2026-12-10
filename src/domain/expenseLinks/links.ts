import type { Transaction } from "../statements/statements.types";
import { monthOf } from "../budget/months";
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
