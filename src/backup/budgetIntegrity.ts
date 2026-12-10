import type { BudgetData } from "../domain/budget/budget.types";
import type { ExpensesData } from "../domain/expenses/expenses.types";
import type { StatementsData } from "../domain/statements/statements.types";

export function hasOrphanBudget(budget: BudgetData, expenses: ExpensesData, statements: StatementsData | null): boolean {
  const ids = new Set(budget.categories.map((c) => c.id));
  const known = (id: string | null) => id === null || ids.has(id);
  return !(
    budget.rules.every((r) => known(r.categoryId)) &&
    expenses.purchases.every((p) => known(p.categoryId)) &&
    expenses.subscriptions.every((s) => known(s.categoryId)) &&
    (statements?.transactions ?? []).every((t) => known(t.categoryId))
  );
}
