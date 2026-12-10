import { DEFAULT_CATEGORY_ID } from "../../domain/budget";
import { expenseRef, purchaseDraftFromTransaction } from "../../domain/expenseLinks";
import type { Purchase } from "../../domain/expenses/expenses.types";
import { useAppStore } from "../../store/appStore";
import { useStatementsStore } from "../statements/statementsStore";
import { findTransaction, patchTransactions } from "./patchTransactions";

export async function createPurchaseFromTransaction(transactionId: string, categoryId: string | null): Promise<Purchase> {
  const tx = findTransaction(transactionId);
  const account = useStatementsStore.getState().accounts.find((a) => a.id === tx.accountId);
  if (!account) throw new Error("Compte introuvable.");
  const purchase = useAppStore.getState().addPurchase(
    purchaseDraftFromTransaction(tx, account, categoryId ?? tx.categoryId ?? DEFAULT_CATEGORY_ID),
  );
  const assigned = tx.categoryId === null ? categoryId : null;
  try {
    await patchTransactions([{
      id: tx.id,
      patch: { expenseRef: expenseRef("purchase", purchase.id), ...(assigned ? { categoryId: assigned, categoryRuleId: null } : {}) },
    }]);
  } catch (error) {
    useAppStore.getState().removePurchase(purchase.id);
    throw error;
  }
  return purchase;
}
