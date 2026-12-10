import { getTableColumns, notInArray, sql } from "drizzle-orm";
import type { SQL } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import type { StatementsData } from "../../../src/domain/statements/statements.types";
import { accounts, balanceSnapshots, columnMappings, statements, transactions } from "../db/schema";
import { listAccounts } from "./accountsRepository";
import { chunk } from "./chunk";
import type { Executor, Tx } from "./executor.types";
import { listBalances, listStatements, listTransactions } from "./listRepository";
import { listMappings } from "./mappingsRepository";
import { accountToRow, mappingToRow } from "./rowMappers";

export async function exportStatementsData(db: Executor): Promise<StatementsData> {
  return {
    accounts: await listAccounts(db),
    statements: await listStatements(db),
    transactions: await listTransactions(db),
    balances: await listBalances(db),
    mappings: await listMappings(db),
  };
}

function overwrite(table: PgTable): Record<string, SQL> {
  return Object.fromEntries(
    Object.entries(getTableColumns(table))
      .filter(([key]) => key !== "id")
      .map(([key, column]) => [key, sql.raw(`excluded."${column.name}"`)]),
  );
}

export async function replaceStatementsData(tx: Tx, data: StatementsData): Promise<void> {
  const accountIds = data.accounts.map((a) => a.id);
  const statementIds = data.statements.map((s) => s.id);
  await tx.delete(transactions);
  await tx.delete(balanceSnapshots);
  await tx.delete(columnMappings);
  await (statementIds.length > 0 ? tx.delete(statements).where(notInArray(statements.id, statementIds)) : tx.delete(statements));
  for (const part of chunk(data.accounts.map(accountToRow))) {
    await tx
      .insert(accounts)
      .values(part)
      .onConflictDoUpdate({
        target: accounts.id,
        set: overwrite(accounts),
      });
  }
  for (const part of chunk(data.statements)) {
    await tx
      .insert(statements)
      .values(part)
      .onConflictDoUpdate({
        target: statements.id,
        set: overwrite(statements),
      });
  }
  await (accountIds.length > 0 ? tx.delete(accounts).where(notInArray(accounts.id, accountIds)) : tx.delete(accounts));
  await tx.update(statements).set({
    hasFile: sql`exists (select 1 from statement_files f where f.statement_id = ${statements.id})`,
  });
  for (const part of chunk(data.transactions)) await tx.insert(transactions).values(part);
  for (const part of chunk(data.balances)) await tx.insert(balanceSnapshots).values(part);
  for (const part of chunk(data.mappings.map(mappingToRow))) await tx.insert(columnMappings).values(part);
}
