import { useMemo } from "react";
import { linkedPurchaseIds } from "../../domain/expenseLinks";
import { useStatementsData } from "../statements/useStatementsData";

export function useLinkedPurchaseIds(): Set<string> {
  const { transactions } = useStatementsData();
  return useMemo(() => linkedPurchaseIds(transactions), [transactions]);
}
