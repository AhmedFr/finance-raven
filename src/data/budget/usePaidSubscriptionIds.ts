import { useMemo } from "react";
import { paidSubscriptionIds } from "../../domain/expenseLinks";
import { useStatementsData } from "../statements/useStatementsData";

export function usePaidSubscriptionIds(month: string): Set<string> {
  const { transactions } = useStatementsData();
  return useMemo(() => paidSubscriptionIds(transactions, month), [transactions, month]);
}
