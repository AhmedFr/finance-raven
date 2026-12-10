import type { StatementsData } from "../../../src/domain/statements/statements.types";

function hasRepeats(values: string[]): boolean {
  return new Set(values).size !== values.length;
}

export function hasDuplicates(data: StatementsData): boolean {
  return (
    hasRepeats(data.accounts.map((a) => a.id)) ||
    hasRepeats(data.statements.map((s) => s.id)) ||
    hasRepeats(data.transactions.map((t) => t.id)) ||
    hasRepeats(data.balances.map((b) => b.id)) ||
    hasRepeats(data.mappings.map((m) => m.id)) ||
    hasRepeats(data.transactions.map((t) => JSON.stringify([t.accountId, t.fingerprint])))
  );
}
