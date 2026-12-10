import type { ImportBatch, ImportOutcome, Transaction } from "../../../domain/statements/statements.types";
import { addOrSkip, request } from "./idb";
import { STORES } from "./local.constants";

async function applyLink(store: IDBObjectStore, transactionId: string, transferPairId: string) {
  const current = (await request(store.get(transactionId))) as Transaction | undefined;
  if (current) await request(store.put({ ...current, transferPairId }));
}

export async function writeBatch(tx: IDBTransaction, batch: ImportBatch): Promise<ImportOutcome> {
  const transactions = tx.objectStore(STORES.transactions);
  const added = await Promise.all(batch.transactions.map((t) => addOrSkip(transactions, t)));
  for (const link of batch.transferLinks) await applyLink(transactions, link.transactionId, link.transferPairId);
  tx.objectStore(STORES.statements).put({ ...batch.statement, hasFile: false });
  const balances = tx.objectStore(STORES.balances);
  for (const balance of batch.balances) balances.put(balance);
  const inserted = added.filter(Boolean).length;
  return { inserted, skipped: added.length - inserted };
}
