import { useMemo } from "react";
import { categoryUsage } from "../../domain/budget";
import type { CategoryUsage } from "../../domain/budget/budget.types";
import { useAppStore } from "../../store/appStore";
import { useStatementsData } from "../statements/useStatementsData";

export function useCategoryUsage(id: string): CategoryUsage {
  const { transactions } = useStatementsData();
  const expenses = useAppStore((s) => s.expenses);
  const rules = useAppStore((s) => s.budget.rules);
  return useMemo(() => categoryUsage(id, { expenses, rules, transactions }), [id, expenses, rules, transactions]);
}
