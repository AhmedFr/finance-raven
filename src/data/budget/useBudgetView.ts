import { useMemo } from "react";
import { autoCategorizedShare, budgetMonth, previousMonths, monthBounds } from "../../domain/budget";
import type { AutoShare, BudgetMonth } from "../../domain/budget/budget.types";
import { unlinkedExpenses } from "../../domain/expenseLinks";
import type { UnlinkedExpense } from "../../domain/expenseLinks/expenseLinks.types";
import { useAppStore } from "../../store/appStore";
import { useRates } from "../statements/useRates";
import { useStatementsData } from "../statements/useStatementsData";
import type { StatementsStatus } from "../statements/statementsStore.types";
import { useEnsureRates } from "./useEnsureRates";

export interface BudgetView {
  status: StatementsStatus;
  budget: BudgetMonth;
  autoShare: AutoShare;
  unlinked: UnlinkedExpense[];
  hasAccounts: boolean;
}

export function useBudgetView(month: string): BudgetView {
  const { status, accounts, transactions, repositoryKind } = useStatementsData();
  const budget = useAppStore((s) => s.budget);
  const expenses = useAppStore((s) => s.expenses);
  const fx = useAppStore((s) => s.profile.fxToEur);
  const { lookup } = useRates();
  const from = monthBounds(previousMonths(month, 12)[0]).from;
  useEnsureRates(from, monthBounds(month).to, repositoryKind === "instance");
  return useMemo(() => ({
    status,
    hasAccounts: accounts.length > 0,
    budget: budgetMonth({ month, transactions, accounts, categories: budget.categories, totalTarget: budget.totalTarget, lookup }),
    autoShare: autoCategorizedShare(transactions, accounts, month),
    unlinked: unlinkedExpenses(month, expenses, transactions, fx),
  }), [status, accounts, transactions, budget, expenses, fx, lookup, month]);
}
