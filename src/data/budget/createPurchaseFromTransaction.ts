import { DEFAULT_CATEGORY_ID } from "../../domain/budget";
import { expenseRef, purchaseDraftFromTransaction } from "../../domain/expenseLinks";
import type { Purchase } from "../../domain/expenses/expenses.types";
import { useAppStore } from "../../store/appStore";
import { useStatementsStore } from "../statements/statementsStore";
import { assertLinkable } from "./assertLinkable";
import { findTransaction, patchTransactions } from "./patchTransactions";

function existingCategory(id: string): string {
  const active = useAppStore.getState().budget.categories.filter((c) => !c.archived);
  if (active.some((c) => c.id === id)) return id;
  if (active.some((c) => c.id === DEFAULT_CATEGORY_ID)) return DEFAULT_CATEGORY_ID;
  const first = active[0];
  if (!first) throw new Error("Aucune catégorie active.");
  return first.id;
}

export async function createPurchaseFromTransaction(transactionId: string, categoryId: string | null): Promise<Purchase> {
  const tx = findTransaction(transactionId);
  assertLinkable(tx);
  const account = useStatementsStore.getState().accounts.find((a) => a.id === tx.accountId);
  if (!account) throw new Error("Compte introuvable.");
  const purchase = useAppStore.getState().addPurchase(
    purchaseDraftFromTransaction(tx, account, existingCategory(categoryId ?? tx.categoryId ?? DEFAULT_CATEGORY_ID)),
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
