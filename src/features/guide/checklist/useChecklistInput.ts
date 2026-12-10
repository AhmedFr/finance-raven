import { useMemo } from "react";
import type { ChecklistInput } from "../../../domain/guide";
import { useStatementsData } from "../../../data/statements/useStatementsData";
import { useInstanceStatus } from "../../../instance/status/useInstanceStatus";
import { useAppStore } from "../../../store/appStore";
import { useNotificationsEnabled } from "./useNotificationsEnabled";

export function useChecklistInput(): ChecklistInput {
  const instance = useInstanceStatus((s) => s.mode === "instance");
  const entriesCount = useAppStore((s) => s.entries.length);
  const caisses = useAppStore((s) => s.caisses);
  const categories = useAppStore((s) => s.budget.categories);
  const budgetTotalTarget = useAppStore((s) => s.budget.totalTarget);
  const subscriptionsCount = useAppStore((s) => s.expenses.subscriptions.length);
  const { accounts, statements } = useStatementsData();
  const notificationsEnabled = useNotificationsEnabled(instance);
  return useMemo(() => ({
    mode: instance ? "instance" : "local",
    entriesCount,
    accountsCount: accounts.length,
    statementsCount: statements.length,
    caissesSetUp: caisses.setupAt !== null,
    splitRuleLines: caisses.rule.steps.length,
    categoriesWithTarget: categories.filter((c) => !c.archived && (c.monthlyTarget ?? 0) > 0).length,
    budgetTotalTarget,
    subscriptionsCount,
    notificationsEnabled,
  }), [instance, entriesCount, accounts.length, statements.length, caisses, categories, budgetTotalTarget, subscriptionsCount, notificationsEnabled]);
}
