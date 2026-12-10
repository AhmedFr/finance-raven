import type { StatementsData } from "../domain/statements/statements.types";

export function hasOrphanStatements(data: StatementsData): boolean {
  const accountIds = new Set(data.accounts.map((a) => a.id));
  const known = (row: { accountId: string }) => accountIds.has(row.accountId);
  return !(data.transactions.every(known) && data.statements.every(known) && data.balances.every(known));
}
