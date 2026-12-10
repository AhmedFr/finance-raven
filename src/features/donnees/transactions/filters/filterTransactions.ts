import type { Transaction } from "../../../../domain/statements/statements.types";
import type { FilterContext, TransactionFilters } from "./filterTransactions.types";

export const NO_FILTERS: TransactionFilters = { accountId: "", month: "", scope: "all", toReconcile: false, transfers: false };

export function needsReconciliation(tx: Transaction, proAccountIds: ReadonlySet<string>, suggestedIds: ReadonlySet<string>): boolean {
  if (tx.transferPairId) return false;
  if (suggestedIds.has(tx.id)) return true;
  return proAccountIds.has(tx.accountId) && tx.amount > 0 && !tx.entryId;
}

export function filterTransactions(transactions: Transaction[], filters: TransactionFilters, ctx: FilterContext): Transaction[] {
  const scopeById = new Map(ctx.accounts.map((a) => [a.id, a.scope]));
  const proIds = new Set(ctx.accounts.filter((a) => a.scope === "pro").map((a) => a.id));
  return transactions
    .filter((t) => {
      if (filters.accountId && t.accountId !== filters.accountId) return false;
      if (filters.month && !t.date.startsWith(filters.month)) return false;
      if (filters.scope !== "all" && scopeById.get(t.accountId) !== filters.scope) return false;
      if (filters.transfers && !t.transferPairId) return false;
      if (filters.toReconcile && !needsReconciliation(t, proIds, ctx.suggestedIds)) return false;
      return true;
    })
    .sort((a, b) => (a.date === b.date ? a.id.localeCompare(b.id) : b.date.localeCompare(a.date)));
}
