import { useMemo, useState } from "react";
import type { ScopeFilter } from "../../domain/expenses/expenses.types";
import { filterExpenses } from "../../domain/expenses/scope";
import { expensesKpis } from "../../domain/expenses/kpis";
import { upcomingChanges } from "../../domain/expenses/upcoming";
import { useToday } from "../../hooks/useToday";
import { useAppStore } from "../../store/appStore";
import { groupPurchasesByMonth } from "./groupPurchases";

export function useExpensesModel() {
  const expenses = useAppStore((s) => s.expenses);
  const fx = useAppStore((s) => s.profile.fxToEur);
  const today = useToday();
  const [filter, setFilter] = useState<ScopeFilter>("tout");

  return useMemo(() => {
    const filtered = filterExpenses(expenses, filter);
    return {
      today,
      fx,
      filter,
      setFilter,
      kpis: expensesKpis(expenses, today, fx, filter),
      upcoming: upcomingChanges(filtered.subscriptions, today),
      subscriptions: filtered.subscriptions,
      purchaseGroups: groupPurchasesByMonth(filtered.purchases, fx),
    };
  }, [expenses, fx, today, filter]);
}
