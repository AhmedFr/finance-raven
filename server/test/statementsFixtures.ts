import { createHash } from "node:crypto";
import type {
  Account,
  BalanceSnapshot,
  ColumnMapping,
  Statement,
  Transaction,
} from "../../src/domain/statements/statements.types";
import type { CommitImportRequest } from "../../src/instance/api/statementsContract";

export const sha256Of = (bytes: Buffer): string => createHash("sha256").update(bytes).digest("hex");

export function makeAccount(id: string, overrides: Partial<Account> = {}): Account {
  return {
    id,
    bank: "Banque Test",
    label: `Compte ${id}`,
    currency: "EUR",
    scope: "pro",
    kind: "courant",
    openingBalance: null,
    ...overrides,
  };
}

export function makeTransaction(id: string, accountId: string, overrides: Partial<Transaction> = {}): Transaction {
  return {
    id,
    accountId,
    statementId: null,
    date: "2026-11-03",
    amount: -8.1,
    currency: "EUR",
    rawLabel: "Achat test",
    counterparty: null,
    fingerprint: `fp-${id}`,
    categoryId: null,
    categoryRuleId: null,
    transferPairId: null,
    entryId: null,
    taxPaymentRef: null,
    expenseRef: null,
    ...overrides,
  };
}

export function makeStatement(id: string, accountId: string, file: Buffer, overrides: Partial<Statement> = {}): Statement {
  return {
    id,
    accountId,
    readerId: "wise",
    fileName: "releve-2026-11.csv",
    sha256: sha256Of(file),
    periodStart: "2026-11-01",
    periodEnd: "2026-11-30",
    importedAt: "2026-12-01T10:00:00.000Z",
    transactionCount: 0,
    hasFile: false,
    ...overrides,
  };
}

export function makeBalance(id: string, accountId: string, overrides: Partial<BalanceSnapshot> = {}): BalanceSnapshot {
  return { id, accountId, statementId: null, date: "2026-11-30", amount: 1987.5, source: "releve", ...overrides };
}

export function makeMapping(id: string, bank: string): ColumnMapping {
  return {
    id,
    bank,
    delimiter: ";",
    encoding: "utf-8",
    decimal: ",",
    dateFormat: "DD.MM.YYYY",
    columns: {
      date: "Jour",
      amount: null,
      debit: "Debit",
      credit: "Credit",
      label: "Operation",
      counterparty: null,
      balance: "Solde",
      currency: null,
    },
    defaultCurrency: "EUR",
    updatedAt: "2026-12-01T10:00:00.000Z",
  };
}

export function importBody(
  statementId: string,
  accountId: string,
  file: Buffer | null,
  transactions: Transaction[],
  overrides: Partial<CommitImportRequest> = {},
): CommitImportRequest {
  return {
    statement: makeStatement(statementId, accountId, file ?? Buffer.from(""), { transactionCount: transactions.length }),
    transactions: transactions.map((t) => ({ ...t, statementId })),
    balances: [],
    transferLinks: [],
    file: file ? { base64: file.toString("base64"), mime: "text/csv" } : null,
    ...overrides,
  };
}
