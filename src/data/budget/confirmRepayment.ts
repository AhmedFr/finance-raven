import type { RepaymentSuggestion } from "../../domain/debts/debts.types";
import { useAppStore } from "../../store/appStore";

export async function confirmRepayment(s: RepaymentSuggestion): Promise<void> {
  const added = useAppStore.getState().addRepayment(s.debtId, { date: s.date, amount: s.amount, transactionId: s.transactionId });
  if (!added) throw new Error("Remboursement impossible.");
}
