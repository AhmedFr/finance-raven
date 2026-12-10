import { useMemo } from "react";
import { useRepaymentSuggestions } from "../../../../data/budget";
import { debtSummary } from "../../../../domain/debts";
import { useAppStore } from "../../../../store/appStore";
import { useStatementsData } from "../../../donnees/data";

export function useDebtsModel(today: string) {
  const debts = useAppStore((s) => s.budget.debts);
  const addRepayment = useAppStore((s) => s.addRepayment);
  const removeRepayment = useAppStore((s) => s.removeRepayment);
  const suggestions = useRepaymentSuggestions();
  const { transactions } = useStatementsData();
  const cards = useMemo(
    () =>
      debts.map((debt) => ({
        debt,
        summary: debtSummary(debt, today),
        suggestions: suggestions
          .filter((s) => s.debtId === debt.id)
          .map((suggestion) => {
            const tx = transactions.find((t) => t.id === suggestion.transactionId);
            return { suggestion, label: tx ? tx.counterparty || tx.rawLabel : "Transaction" };
          }),
      })),
    [debts, suggestions, transactions, today],
  );
  return { cards, addRepayment, removeRepayment };
}
