import type { Account, Transaction } from "../statements/statements.types";
import type { PurchaseDraft } from "./expenseLinks.types";

export const purchaseDraftFromTransaction = (tx: Transaction, account: Account, categoryId: string): PurchaseDraft => ({
  date: tx.date,
  label: tx.counterparty || tx.rawLabel,
  amount: Math.abs(tx.amount),
  currency: tx.currency,
  scope: account.scope,
  categoryId,
  notes: "",
});
