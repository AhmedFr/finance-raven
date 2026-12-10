import { useMemo } from "react";
import { previewRules } from "../../domain/budget";
import type { RuleApplication } from "../../domain/budget/budget.types";
import { useAppStore } from "../../store/appStore";
import { useStatementsData } from "../statements/useStatementsData";

export function useRulesPreview(onlyRuleId?: string): RuleApplication {
  const { transactions } = useStatementsData();
  const budget = useAppStore((s) => s.budget);
  return useMemo(
    () => previewRules(transactions, budget.rules, budget.categories, onlyRuleId),
    [transactions, budget.rules, budget.categories, onlyRuleId],
  );
}
