import { eq } from "drizzle-orm";
import type { BalanceSnapshot, Statement, Transaction } from "../../../src/domain/statements/statements.types";
import { balanceSnapshots, statements, transactions } from "../db/schema";
import type { Executor } from "./executor.types";
import { balanceFromRow, statementFromRow, transactionFromRow } from "./rowMappers";

export async function listStatements(db: Executor): Promise<Statement[]> {
  const rows = await db.select().from(statements).orderBy(statements.importedAt, statements.id);
  return rows.map(statementFromRow);
}

export async function listTransactions(db: Executor): Promise<Transaction[]> {
  const rows = await db.select().from(transactions).orderBy(transactions.date, transactions.id);
  return rows.map(transactionFromRow);
}

export async function listBalances(db: Executor): Promise<BalanceSnapshot[]> {
  const rows = await db.select().from(balanceSnapshots).orderBy(balanceSnapshots.date, balanceSnapshots.id);
  return rows.map(balanceFromRow);
}

export async function statementFileName(db: Executor, id: string): Promise<string | null> {
  const [row] = await db.select({ fileName: statements.fileName }).from(statements).where(eq(statements.id, id));
  return row?.fileName ?? null;
}
