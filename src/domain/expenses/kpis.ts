import { parseIso } from "../dates/dates";
import type { ExpensesData, ExpensesKpis, FxToEur, ScopeFilter } from "./expenses.types";
import { purchaseEur } from "./purchases";
import { filterExpenses } from "./scope";
import { subscriptionMonthCharge, subscriptionsMonthlyEurAt } from "./subscriptions";
import { upcomingChanges } from "./upcoming";

export const expensesKpis = (data: ExpensesData, today: string, fx: FxToEur, filter: ScopeFilter): ExpensesKpis => {
  const { purchases, subscriptions } = filterExpenses(data, filter);
  const { y, m } = parseIso(today);
  const purchasesSpent = purchases
    .filter((p) => {
      const d = parseIso(p.date);
      return d.y === y && d.m === m;
    })
    .reduce((sum, p) => sum + purchaseEur(p, fx), 0);
  const subsSpent = subscriptions.reduce((sum, s) => sum + subscriptionMonthCharge(s, y, m, fx), 0);
  const first = upcomingChanges(subscriptions, today)[0];
  return {
    spentThisMonth: purchasesSpent + subsSpent,
    monthlyNow: subscriptionsMonthlyEurAt(subscriptions, today, fx),
    next: first ? { change: first, monthlyAfter: subscriptionsMonthlyEurAt(subscriptions, first.effectiveDate, fx) } : null,
  };
};
