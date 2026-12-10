import type { StatementsData } from "../../../domain/statements/statements.types";
import { transactionDone } from "./idb";
import { ALL_STORES } from "./local.constants";

export async function replaceAllData(db: IDBDatabase, data: StatementsData): Promise<void> {
  const tx = db.transaction(ALL_STORES, "readwrite");
  const done = transactionDone(tx);
  done.catch(() => undefined);
  for (const name of ALL_STORES) tx.objectStore(name).clear();
  const rows: Record<(typeof ALL_STORES)[number], unknown[]> = {
    accounts: data.accounts,
    statements: data.statements,
    transactions: data.transactions,
    balances: data.balances,
    mappings: data.mappings,
  };
  for (const name of ALL_STORES) for (const row of rows[name]) tx.objectStore(name).put(row);
  await done;
}
