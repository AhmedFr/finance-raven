import type { Transaction } from "../../../domain/statements/statements.types";

export function normalizeTransaction(stored: Transaction): Transaction {
  return { ...stored, categoryRuleId: stored.categoryRuleId ?? null, expenseRef: stored.expenseRef ?? null };
}
