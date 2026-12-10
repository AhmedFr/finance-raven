import { useMemo } from "react";
import { repaymentTransactionIds, suggestRepayments } from "../../domain/debts";
import type { RepaymentSuggestion } from "../../domain/debts/debts.types";
import { useAppStore } from "../../store/appStore";
import { useRates } from "../statements/useRates";
import { useStatementsData } from "../statements/useStatementsData";
import { useEnsureRates } from "./useEnsureRates";
import { useTransactionsRange } from "./useTransactionsRange";

export function useRepaymentSuggestions(): RepaymentSuggestion[] {
  const { accounts, transactions, repositoryKind } = useStatementsData();
  const debts = useAppStore((s) => s.budget.debts);
  const { lookup } = useRates();
  const range = useTransactionsRange(transactions);
  useEnsureRates(range.from, range.to, repositoryKind === "instance");
  return useMemo(
    () => suggestRepayments({ debts, transactions, accounts, lookup, excludedTransactionIds: repaymentTransactionIds(debts) }),
    [debts, transactions, accounts, lookup],
  );
}
