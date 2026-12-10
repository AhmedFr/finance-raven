import type { CsvCell } from "../../lib/csv";
import { categoryLabel } from "../expenses/categories";
import type { ExpensesData, FxToEur } from "../expenses/expenses.types";
import { filterByScope } from "../expenses/scope";
import { subscriptionCostForYear } from "../expenses/subscriptions";
import { purchaseEur } from "../expenses/purchases";

export function proExpenseRows(expenses: ExpensesData, years: number[], fx: FxToEur): CsvCell[][] {
  const purchases = [...filterByScope(expenses.purchases, "pro")]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((p): CsvCell[] => [Number(p.date.slice(0, 4)), "Achat", p.date, p.label, categoryLabel(p.categoryId), p.amount, p.currency, purchaseEur(p, fx)]);
  const subscriptions = filterByScope(expenses.subscriptions, "pro").flatMap((s) =>
    [...years].sort((a, b) => a - b).flatMap((year): CsvCell[][] => {
      const cost = subscriptionCostForYear(s, year, fx);
      return cost > 0 ? [[year, "Abonnement", null, s.label, categoryLabel(s.categoryId), null, null, cost]] : [];
    }),
  );
  return [...purchases, ...subscriptions].sort(
    (a, b) =>
      Number(a[0]) - Number(b[0]) ||
      Number(a[1] === "Abonnement") - Number(b[1] === "Abonnement") ||
      String(a[2] ?? "").localeCompare(String(b[2] ?? "")) ||
      String(a[3]).localeCompare(String(b[3])),
  );
}
