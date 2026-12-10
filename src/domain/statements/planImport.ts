import type { BalanceSnapshot, ImportPlan, PlanImportInput, Statement, Transaction } from "./statements.types";
import { markDuplicates } from "./fingerprint";
import { detectTransfers } from "./transfers";

function period(dates: string[], fallback: string): { start: string; end: string } {
  if (dates.length === 0) return { start: fallback, end: fallback };
  const sorted = [...dates].sort();
  return { start: sorted[0], end: sorted[sorted.length - 1] };
}

export function planImport(input: PlanImportInput): ImportPlan {
  const { account, rows, endBalance, existing, newId } = input;
  const statementId = newId();
  const candidates = markDuplicates(account.id, rows, existing);
  const { start, end } = period(rows.map((r) => r.date), endBalance?.date ?? input.importedAt.slice(0, 10));
  const fresh: Transaction[] = candidates
    .filter((c) => !c.duplicate)
    .map((c) => ({
      id: newId(),
      accountId: account.id,
      statementId,
      date: c.row.date,
      amount: c.row.amount,
      currency: c.row.currency,
      rawLabel: c.row.rawLabel,
      counterparty: c.row.counterparty,
      fingerprint: c.fingerprint,
      categoryId: null,
      categoryRuleId: null,
      transferPairId: null,
      entryId: null,
      taxPaymentRef: null,
      expenseRef: null,
    }));
  const detection = detectTransfers(fresh, existing, input.rates, newId);
  const statement: Statement = {
    id: statementId,
    accountId: account.id,
    readerId: input.readerId,
    fileName: input.fileName,
    sha256: input.sha256,
    periodStart: start,
    periodEnd: end,
    importedAt: input.importedAt,
    transactionCount: rows.length,
    hasFile: false,
  };
  const balances: BalanceSnapshot[] = endBalance
    ? [{ id: newId(), accountId: account.id, statementId, date: endBalance.date, amount: endBalance.amount, source: "releve" }]
    : [];
  return {
    statement,
    candidates,
    newTransactions: detection.transactions,
    duplicateCount: candidates.length - fresh.length,
    transferLinks: detection.transferLinks,
    transferCount: detection.pairCount,
    balances,
  };
}
