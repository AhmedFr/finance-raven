import type { Transaction } from "../statements/statements.types";

export const isFreeOutflow = (tx: Transaction): boolean =>
  tx.amount < 0 && tx.transferPairId === null && tx.entryId === null && tx.taxPaymentRef === null && tx.expenseRef === null;

export const linkCandidates = (transactions: readonly Transaction[], excluded: ReadonlySet<string>): Transaction[] =>
  transactions.filter((tx) => isFreeOutflow(tx) && !excluded.has(tx.id));
