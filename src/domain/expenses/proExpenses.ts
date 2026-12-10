import type { ExpensesData, FxToEur, ProExpensesYear } from "./expenses.types";
import { purchasesTotalForYear } from "./purchases";
import { filterExpenses } from "./scope";
import { subscriptionCostForYear } from "./subscriptions";

export const proExpensesForYear = (data: ExpensesData, year: number, fx: FxToEur): ProExpensesYear => {
  const { purchases, subscriptions } = filterExpenses(data, "pro");
  const purchasesTotal = purchasesTotalForYear(purchases, year, fx);
  const subscriptionsTotal = subscriptions.reduce((sum, s) => sum + subscriptionCostForYear(s, year, fx), 0);
  return { year, purchases: purchasesTotal, subscriptions: subscriptionsTotal, total: purchasesTotal + subscriptionsTotal };
};
