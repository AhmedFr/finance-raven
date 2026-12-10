import type {
  Account, BalanceSnapshot, ColumnMapping, ImportBatch, Statement, Transaction,
} from "../../../domain/statements/statements.types";

export const account = (patch: Partial<Account> = {}): Account => ({
  id: "a1", bank: "Wise", label: "Wise EUR", currency: "EUR", scope: "pro", kind: "courant", openingBalance: null, ...patch,
});

export const statement = (patch: Partial<Statement> = {}): Statement => ({
  id: "st1", accountId: "a1", readerId: "wise", fileName: "wise.csv", sha256: "a".repeat(64),
  periodStart: "2026-11-01", periodEnd: "2026-11-30", importedAt: "2026-12-01T10:00:00.000Z", transactionCount: 2, hasFile: false, ...patch,
});

export const transaction = (patch: Partial<Transaction> = {}): Transaction => ({
  id: "t1", accountId: "a1", statementId: "st1", date: "2026-11-03", amount: -8, currency: "EUR", rawLabel: "Hébergement web",
  counterparty: null, fingerprint: "fp1", categoryId: null, transferPairId: null, entryId: null, taxPaymentRef: null, categoryRuleId: null, expenseRef: null, ...patch,
});

export const balance = (patch: Partial<BalanceSnapshot> = {}): BalanceSnapshot => ({
  id: "b1", accountId: "a1", statementId: "st1", date: "2026-11-30", amount: 1987.5, source: "releve", ...patch,
});

export const mapping = (patch: Partial<ColumnMapping> = {}): ColumnMapping => ({
  id: "m1", bank: "Autre", delimiter: ";", encoding: "utf-8", decimal: ",", dateFormat: "DD.MM.YYYY",
  columns: { date: "Jour", amount: null, debit: "Débit", credit: "Crédit", label: "Opération", counterparty: null, balance: "Solde", currency: null },
  defaultCurrency: "EUR", updatedAt: "2026-12-01T10:00:00.000Z", ...patch,
});

export const batch = (patch: Partial<ImportBatch> = {}): ImportBatch => ({
  statement: statement(),
  transactions: [transaction(), transaction({ id: "t2", fingerprint: "fp2", amount: 3000, rawLabel: "Client Nord" })],
  balances: [balance()],
  transferLinks: [],
  file: null,
  ...patch,
});
