import type { StatementsData } from "../../../src/domain/statements/statements.types";
import { hasDuplicates } from "./duplicates";

export function hasDanglingReferences(data: StatementsData): boolean {
  const accounts = new Set(data.accounts.map((a) => a.id));
  return (
    hasDuplicates(data) ||
    data.statements.some((s) => !accounts.has(s.accountId)) ||
    data.transactions.some((t) => !accounts.has(t.accountId)) ||
    data.balances.some((b) => !accounts.has(b.accountId))
  );
}
