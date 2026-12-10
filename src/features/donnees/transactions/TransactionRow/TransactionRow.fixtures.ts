import type { Transaction } from "../../../../domain/statements/statements.types";

export const TRANSACTION_FIXTURE: Transaction = {
  id: "t1", accountId: "a", statementId: "s", date: "2026-11-06", amount: 3000, currency: "EUR", rawLabel: "Received from Client Nord FACT-2026-11",
  counterparty: "Client Nord", fingerprint: "f", categoryId: null, categoryRuleId: null, transferPairId: null, entryId: null, taxPaymentRef: null, expenseRef: null,
};
