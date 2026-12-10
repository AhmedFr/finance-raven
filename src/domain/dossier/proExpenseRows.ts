import type { CsvCell } from "../../lib/csv";
import { categoryLabel } from "../budget/categories";
import type { Category } from "../budget/budget.types";
import type { ExpensesData, FxToEur } from "../expenses/expenses.types";
import { filterByScope } from "../expenses/scope";
import { subscriptionCostForYear } from "../expenses/subscriptions";
import { PRO_EXPENSE_TYPES } from "./dossier.constants";
import { purchaseEur } from "../expenses/purchases";

export function proExpenseRows(expenses: ExpensesData, years: number[], currentYear: number, fx: FxToEur, categories: Category[]): CsvCell[][] {
  const purchases = [...filterByScope(expenses.purchases, "pro")]
    .filter((p) => years.includes(Number(p.date.slice(0, 4))))
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((p): CsvCell[] => [Number(p.date.slice(0, 4)), PRO_EXPENSE_TYPES.purchase, p.date, p.label, categoryLabel(categories, p.categoryId), p.amount, p.currency, purchaseEur(p, fx)]);
  const subscriptions = filterByScope(expenses.subscriptions, "pro").flatMap((s) =>
    [...years].sort((a, b) => a - b).flatMap((year): CsvCell[][] => {
      const cost = subscriptionCostForYear(s, year, fx);
      return cost > 0 ? [[year, year > currentYear ? PRO_EXPENSE_TYPES.projectedSubscription : PRO_EXPENSE_TYPES.subscription, null, s.label, categoryLabel(categories, s.categoryId), null, null, cost]] : [];
    }),
  );
  return [...purchases, ...subscriptions].sort(
    (a, b) =>
      Number(a[0]) - Number(b[0]) ||
      Number(a[1] !== PRO_EXPENSE_TYPES.purchase) - Number(b[1] !== PRO_EXPENSE_TYPES.purchase) ||
      String(a[2] ?? "").localeCompare(String(b[2] ?? "")) ||
      String(a[3]).localeCompare(String(b[3])),
  );
}
