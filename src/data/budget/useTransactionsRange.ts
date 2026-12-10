import { useMemo } from "react";
import type { Transaction } from "../../domain/statements/statements.types";

export function useTransactionsRange(transactions: Transaction[]): { from: string | null; to: string | null } {
  return useMemo(() => {
    if (transactions.length === 0) return { from: null, to: null };
    let from = transactions[0].date;
    let to = from;
    for (const t of transactions) {
      if (t.date < from) from = t.date;
      if (t.date > to) to = t.date;
    }
    return { from, to };
  }, [transactions]);
}
