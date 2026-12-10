import type {
  Account, BalanceSnapshot, ColumnMapping, ImportBatch, ImportOutcome, Statement, StatementsData, Transaction, TransactionPatch,
} from "../../../domain/statements/statements.types";
import type { StatementsRepository } from "../statementsRepository.types";
import { normalizeTransaction } from "./normalizeTransaction";
import { request, transactionDone } from "./idb";
import { ALL_STORES, INDEXES, STORES } from "./local.constants";
import { openDatabase } from "./openDatabase";
import { replaceAllData } from "./replaceAllData";
import { writeBatch } from "./writeBatch";

export function createLocalRepository(idbFactory: IDBFactory | undefined = globalThis.indexedDB): StatementsRepository {
  let opening: Promise<IDBDatabase> | null = null;
  const db = () => {
    opening ??= openDatabase(idbFactory).catch((error) => {
      opening = null;
      throw error;
    });
    return opening;
  };
  const all = async <T>(store: (typeof ALL_STORES)[number]): Promise<T[]> =>
    (await request((await db()).transaction(store).objectStore(store).getAll())) as T[];

  return {
    kind: "local",
    listAccounts: () => all<Account>(STORES.accounts),
    listStatements: () => all<Statement>(STORES.statements),
    listTransactions: async () => (await all<Transaction>(STORES.transactions)).map(normalizeTransaction),
    listBalances: () => all<BalanceSnapshot>(STORES.balances),
    listMappings: () => all<ColumnMapping>(STORES.mappings),
    listRates: async () => [],
    async saveAccount(account) {
      const tx = (await db()).transaction(STORES.accounts, "readwrite");
      tx.objectStore(STORES.accounts).put(account);
      await transactionDone(tx);
      return account;
    },
    async removeAccount(id) {
      const tx = (await db()).transaction(ALL_STORES, "readwrite");
      const done = transactionDone(tx);
      done.catch(() => undefined);
      const count = await request(tx.objectStore(STORES.transactions).index(INDEXES.byAccount).count(id));
      if (count > 0) {
        tx.abort();
        await done.catch(() => undefined);
        return false;
      }
      for (const name of [STORES.statements, STORES.balances]) {
        const index = tx.objectStore(name).index(INDEXES.byAccount);
        for (const key of await request(index.getAllKeys(id))) tx.objectStore(name).delete(key);
      }
      tx.objectStore(STORES.accounts).delete(id);
      await done;
      return true;
    },
    async commitImport(batch: ImportBatch): Promise<ImportOutcome> {
      const tx = (await db()).transaction([STORES.transactions, STORES.statements, STORES.balances], "readwrite");
      const done = transactionDone(tx);
      done.catch(() => undefined);
      const outcome = await writeBatch(tx, batch);
      await done;
      return outcome;
    },
    async patchTransactions(patches: TransactionPatch[]) {
      const tx = (await db()).transaction(STORES.transactions, "readwrite");
      const done = transactionDone(tx);
      done.catch(() => undefined);
      const store = tx.objectStore(STORES.transactions);
      for (const { id, patch } of patches) {
        const current = (await request(store.get(id))) as Transaction | undefined;
        if (current) store.put(normalizeTransaction({ ...current, ...patch }));
      }
      await done;
    },
    async saveMapping(mapping) {
      const tx = (await db()).transaction(STORES.mappings, "readwrite");
      const done = transactionDone(tx);
      done.catch(() => undefined);
      const store = tx.objectStore(STORES.mappings);
      for (const key of await request(store.index(INDEXES.byBank).getAllKeys(mapping.bank))) store.delete(key);
      store.put(mapping);
      await done;
      return mapping;
    },
    async exportAll(): Promise<StatementsData> {
      const [accounts, statements, transactions, balances, mappings] = await Promise.all([
        all<Account>(STORES.accounts), all<Statement>(STORES.statements), all<Transaction>(STORES.transactions),
        all<BalanceSnapshot>(STORES.balances), all<ColumnMapping>(STORES.mappings),
      ]);
      return { accounts, statements, transactions: transactions.map(normalizeTransaction), balances, mappings };
    },
    async replaceAll(data) {
      await replaceAllData(await db(), data);
    },
  };
}
