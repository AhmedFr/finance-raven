import { eq } from "drizzle-orm";
import type { Account } from "../../../src/domain/statements/statements.types";
import type { Db } from "../db/client";
import { accounts, balanceSnapshots, statements, transactions } from "../db/schema";
import type { Executor, Tx } from "./executor.types";
import { isForeignKeyViolation } from "./isForeignKeyViolation";
import { accountFromRow, accountToRow } from "./rowMappers";

export async function listAccounts(db: Executor): Promise<Account[]> {
  const rows = await db.select().from(accounts).orderBy(accounts.label, accounts.id);
  return rows.map(accountFromRow);
}

export async function upsertAccount(db: Executor, account: Account): Promise<void> {
  const row = accountToRow(account);
  await db.insert(accounts).values(row).onConflictDoUpdate({ target: accounts.id, set: row });
}

async function isReferenced(tx: Tx, id: string): Promise<boolean> {
  const [transaction] = await tx.select({ id: transactions.id }).from(transactions).where(eq(transactions.accountId, id)).limit(1);
  const [statement] = await tx.select({ id: statements.id }).from(statements).where(eq(statements.accountId, id)).limit(1);
  const [balance] = await tx.select({ id: balanceSnapshots.id }).from(balanceSnapshots).where(eq(balanceSnapshots.accountId, id)).limit(1);
  return transaction !== undefined || statement !== undefined || balance !== undefined;
}

export async function removeAccount(db: Db, id: string): Promise<boolean> {
  try {
    return await db.transaction(async (tx) => {
      if (await isReferenced(tx, id)) return false;
      await tx.delete(accounts).where(eq(accounts.id, id));
      return true;
    });
  } catch (error) {
    if (isForeignKeyViolation(error)) return false;
    throw error;
  }
}

export async function accountExists(db: Executor, id: string): Promise<boolean> {
  const [row] = await db.select({ id: accounts.id }).from(accounts).where(eq(accounts.id, id));
  return row !== undefined;
}
