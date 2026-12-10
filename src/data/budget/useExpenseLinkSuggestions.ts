import { useMemo } from "react";
import { repaymentTransactionIds } from "../../domain/debts";
import { suggestExpenseLinks } from "../../domain/expenseLinks";
import type { ExpenseLinkSuggestion } from "../../domain/expenseLinks/expenseLinks.types";
import { useAppStore } from "../../store/appStore";
import { useRates } from "../statements/useRates";
import { useStatementsData } from "../statements/useStatementsData";
import { useEnsureRates } from "./useEnsureRates";
import { useTransactionsRange } from "./useTransactionsRange";

export function useExpenseLinkSuggestions(): ExpenseLinkSuggestion[] {
  const { accounts, transactions, repositoryKind } = useStatementsData();
  const expenses = useAppStore((s) => s.expenses);
  const fx = useAppStore((s) => s.profile.fxToEur);
  const debts = useAppStore((s) => s.budget.debts);
  const { lookup } = useRates();
  const range = useTransactionsRange(transactions);
  useEnsureRates(range.from, range.to, repositoryKind === "instance");
  return useMemo(
    () => suggestExpenseLinks({ transactions, accounts, expenses, fx, lookup, excludedTransactionIds: repaymentTransactionIds(debts) }),
    [transactions, accounts, expenses, fx, lookup, debts],
  );
}
