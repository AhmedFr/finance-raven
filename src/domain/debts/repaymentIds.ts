import type { Debt } from "./debts.types";

export function repaymentTransactionIds(debts: readonly Debt[]): Set<string> {
  const ids = new Set<string>();
  for (const debt of debts) for (const r of debt.repayments) if (r.transactionId !== null) ids.add(r.transactionId);
  return ids;
}
