import type {
  Account,
  BalanceSnapshot,
  ColumnMapping,
  Statement,
  Transaction,
} from "../../../src/domain/statements/statements.types";
import type {
  accounts,
  balanceSnapshots,
  columnMappings,
  statements,
  transactions,
} from "../db/schema";

type AccountRow = typeof accounts.$inferSelect;
type StatementRow = typeof statements.$inferSelect;
type TransactionRow = typeof transactions.$inferSelect;
type BalanceRow = typeof balanceSnapshots.$inferSelect;
type MappingRow = typeof columnMappings.$inferSelect;

export function accountFromRow(r: AccountRow): Account {
  const openingBalance =
    r.openingDate !== null && r.openingAmount !== null ? { date: r.openingDate, amount: r.openingAmount } : null;
  return {
    id: r.id,
    bank: r.bank,
    label: r.label,
    currency: r.currency as Account["currency"],
    scope: r.scope as Account["scope"],
    kind: r.kind as Account["kind"],
    openingBalance,
  };
}

export function accountToRow(a: Account): AccountRow {
  return {
    id: a.id,
    bank: a.bank,
    label: a.label,
    currency: a.currency,
    scope: a.scope,
    kind: a.kind,
    openingDate: a.openingBalance?.date ?? null,
    openingAmount: a.openingBalance?.amount ?? null,
  };
}

export function statementFromRow(r: StatementRow): Statement {
  return { ...r, readerId: r.readerId as Statement["readerId"] };
}

export function transactionFromRow(r: TransactionRow): Transaction {
  return { ...r, currency: r.currency as Transaction["currency"] };
}

export function balanceFromRow(r: BalanceRow): BalanceSnapshot {
  return { ...r, source: r.source as BalanceSnapshot["source"] };
}

export function mappingFromRow(r: MappingRow): ColumnMapping {
  return { id: r.id, bank: r.bank, updatedAt: r.updatedAt, ...r.config };
}

export function mappingToRow(m: ColumnMapping): MappingRow {
  const { id, bank, updatedAt, ...config } = m;
  return { id, bank, updatedAt, config };
}
