import { useMemo } from "react";
import { categoryLabel, sortRules } from "../../../../domain/budget";
import { useAppStore } from "../../../../store/appStore";
import { useStatementsData } from "../../../donnees/data";

export function useRulesModel() {
  const rules = useAppStore((s) => s.budget.rules);
  const categories = useAppStore((s) => s.budget.categories);
  const removeRule = useAppStore((s) => s.removeRule);
  const moveRule = useAppStore((s) => s.moveRule);
  const { accounts } = useStatementsData();
  const rows = useMemo(
    () =>
      sortRules(rules).map((rule) => ({
        rule,
        categoryLabel: categoryLabel(categories, rule.categoryId),
        accountLabel: rule.accountId ? accounts.find((a) => a.id === rule.accountId)?.label ?? null : null,
      })),
    [rules, categories, accounts],
  );
  return { rows, removeRule, moveRule };
}
