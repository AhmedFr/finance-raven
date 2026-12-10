import type { ExpenseScope, ExpensesData, ScopeFilter } from "./expenses.types";

export const filterByScope = <T extends { scope: ExpenseScope }>(items: T[], filter: ScopeFilter): T[] =>
  filter === "tout" ? items : items.filter((item) => item.scope === filter);

export const filterExpenses = (data: ExpensesData, filter: ScopeFilter): ExpensesData => ({
  purchases: filterByScope(data.purchases, filter),
  subscriptions: filterByScope(data.subscriptions, filter),
});
