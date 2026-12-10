import type { BudgetData, CategoryRule } from "../domain/budget/budget.types";
import type { ExpensesData } from "../domain/expenses/expenses.types";
import { sortRules } from "../domain/budget";

export function isCategoryUsed(expenses: ExpensesData, budget: BudgetData, id: string): boolean {
  return (
    expenses.purchases.some((p) => p.categoryId === id) ||
    expenses.subscriptions.some((s) => s.categoryId === id) ||
    budget.rules.some((r) => r.categoryId === id)
  );
}

export function nextPriority(rules: CategoryRule[]): number {
  return rules.reduce((max, r) => Math.max(max, r.priority), 0) + 1;
}

export function withRuleMoved(rules: CategoryRule[], id: string, direction: "up" | "down"): CategoryRule[] {
  const sorted = sortRules(rules);
  const index = sorted.findIndex((r) => r.id === id);
  const other = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || other < 0 || other >= sorted.length) return rules;
  const a = sorted[index];
  const b = sorted[other];
  if (a.priority !== b.priority) {
    return rules.map((r) => (r.id === a.id ? { ...r, priority: b.priority } : r.id === b.id ? { ...r, priority: a.priority } : r));
  }
  const step = direction === "up" ? 1 : -1;
  return rules.map((r) => (r.id === a.id ? { ...r, priority: r.priority + step } : r));
}

export function withCategoryMerged(
  expenses: ExpensesData,
  budget: BudgetData,
  fromId: string,
  toId: string,
): { expenses: ExpensesData; budget: BudgetData } {
  const move = <T extends { categoryId: string }>(x: T): T => (x.categoryId === fromId ? { ...x, categoryId: toId } : x);
  return {
    expenses: { purchases: expenses.purchases.map(move), subscriptions: expenses.subscriptions.map(move) },
    budget: { ...budget, categories: budget.categories.filter((c) => c.id !== fromId), rules: budget.rules.map(move) },
  };
}

export function isTransactionRepaid(budget: BudgetData, transactionId: string): boolean {
  return budget.debts.some((d) => d.repayments.some((r) => r.transactionId === transactionId));
}
