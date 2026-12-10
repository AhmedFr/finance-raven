import { NO_CATEGORY_LABEL } from "./budget.constants";
import type { Category, CategoryRule, CategoryScope, CategoryUsage } from "./budget.types";
import type { ExpensesData } from "../expenses/expenses.types";
import type { Transaction } from "../statements/statements.types";

export const categoryLabel = (categories: readonly Category[], id: string | null): string =>
  categories.find((c) => c.id === id)?.label ?? NO_CATEGORY_LABEL;

export const activeCategories = (categories: readonly Category[], scope?: CategoryScope): Category[] =>
  categories.filter((c) => !c.archived && (scope === undefined || c.scope === scope)).sort((a, b) => a.label.localeCompare(b.label, "fr"));

export interface CategoryUsageSources {
  expenses: ExpensesData;
  rules: readonly CategoryRule[];
  transactions: readonly Transaction[];
}

export function categoryUsage(id: string, { expenses, rules, transactions }: CategoryUsageSources): CategoryUsage {
  return {
    purchases: expenses.purchases.filter((p) => p.categoryId === id).length,
    subscriptions: expenses.subscriptions.filter((s) => s.categoryId === id).length,
    rules: rules.filter((r) => r.categoryId === id).length,
    transactions: transactions.filter((t) => t.categoryId === id).length,
  };
}

export function categoryUseCounts(transactions: readonly Transaction[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const t of transactions) if (t.categoryId !== null) counts[t.categoryId] = (counts[t.categoryId] ?? 0) + 1;
  return counts;
}
