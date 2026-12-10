import { eq } from "drizzle-orm";
import type { Account } from "../../../src/domain/statements/statements.types";
import { accounts, transactions } from "../db/schema";
import type { Executor } from "./executor.types";
import { accountFromRow, accountToRow } from "./rowMappers";

export async function listAccounts(db: Executor): Promise<Account[]> {
  const rows = await db.select().from(accounts).orderBy(accounts.label, accounts.id);
  return rows.map(accountFromRow);
}

export async function upsertAccount(db: Executor, account: Account): Promise<void> {
  const row = accountToRow(account);
  await db.insert(accounts).values(row).onConflictDoUpdate({ target: accounts.id, set: row });
}

export async function removeAccount(db: Executor, id: string): Promise<boolean> {
  const [used] = await db.select({ id: transactions.id }).from(transactions).where(eq(transactions.accountId, id)).limit(1);
  if (used) return false;
  await db.delete(accounts).where(eq(accounts.id, id));
  return true;
}

export async function accountExists(db: Executor, id: string): Promise<boolean> {
  const [row] = await db.select({ id: accounts.id }).from(accounts).where(eq(accounts.id, id));
  return row !== undefined;
}
