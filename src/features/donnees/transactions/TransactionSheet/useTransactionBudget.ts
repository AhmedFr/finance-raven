import { useMemo } from "react";
import {
  confirmExpenseLink, confirmRepayment, createPurchaseFromTransaction, createRuleFromTransaction, setTransactionCategory,
  unlinkExpense, useExpenseLinkSuggestions, useRepaymentSuggestions,
} from "../../../../data/budget";
import { activeCategories, ruleDraftFromTransaction, suggestRuleMatch } from "../../../../domain/budget";
import { parseExpenseRef } from "../../../../domain/expenseLinks";
import type { Transaction } from "../../../../domain/statements/statements.types";
import { useAppStore } from "../../../../store/appStore";

type Run = (action: () => Promise<unknown>, close?: boolean) => Promise<void>;

export function useTransactionBudget(transaction: Transaction | null, run: Run) {
  const categories = useAppStore((s) => s.budget.categories);
  const debts = useAppStore((s) => s.budget.debts);
  const expenses = useAppStore((s) => s.expenses);
  const linkSuggestions = useExpenseLinkSuggestions();
  const repaymentSuggestions = useRepaymentSuggestions();

  const options = useMemo(() => {
    const active = activeCategories(categories);
    const current = categories.find((c) => c.id === transaction?.categoryId);
    return current && current.archived ? [...active, current] : active;
  }, [categories, transaction?.categoryId]);

  const eligible = !!transaction && transaction.amount < 0 &&
    transaction.transferPairId === null && transaction.entryId === null && transaction.taxPaymentRef === null;
  const outflow = !!transaction && transaction.amount < 0;
  const showExpenses = eligible || !!transaction?.expenseRef;
  const ref = transaction?.expenseRef ? parseExpenseRef(transaction.expenseRef) : null;
  const linkedLabel = ref
    ? (ref.kind === "purchase" ? expenses.purchases : expenses.subscriptions).find((x) => x.id === ref.targetId)?.label ?? null
    : null;
  const linkedMissing = !!transaction?.expenseRef && linkedLabel === null;
  const suggestions = outflow && transaction ? linkSuggestions.filter((s) => s.transactionId === transaction.id) : [];
  const repayment = outflow && transaction ? repaymentSuggestions.find((s) => s.transactionId === transaction.id) ?? null : null;
  const creditor = repayment ? debts.find((d) => d.id === repayment.debtId)?.creditor ?? "" : null;

  return {
    options, outflow, showExpenses, linkedLabel, linkedMissing, suggestions, creditor,
    suggestedMatch: transaction ? suggestRuleMatch(transaction) : "",
    setCategory: (categoryId: string | null) => transaction && run(() => setTransactionCategory(transaction.id, categoryId), false),
    createRule: (match: string) =>
      transaction && transaction.categoryId &&
      run(() => createRuleFromTransaction(transaction.id, { ...ruleDraftFromTransaction(transaction, transaction.categoryId as string), match })),
    link: (suggestionId: string) => {
      const s = suggestions.find((x) => x.id === suggestionId);
      return s && run(() => confirmExpenseLink(s));
    },
    unlink: () => transaction && run(() => unlinkExpense(transaction.id)),
    createPurchase: () => transaction && run(() => createPurchaseFromTransaction(transaction.id, transaction.categoryId)),
    confirmRepayment: () => repayment && run(() => confirmRepayment(repayment)),
  };
}
