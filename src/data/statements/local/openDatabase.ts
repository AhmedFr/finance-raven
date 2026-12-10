import { request } from "./idb";
import { DB_NAME, DB_VERSION, INDEXES, STORES, UNAVAILABLE_MESSAGE } from "./local.constants";

function upgrade(db: IDBDatabase) {
  db.createObjectStore(STORES.accounts, { keyPath: "id" });
  db.createObjectStore(STORES.statements, { keyPath: "id" }).createIndex(INDEXES.byAccount, "accountId");
  const transactions = db.createObjectStore(STORES.transactions, { keyPath: "id" });
  transactions.createIndex(INDEXES.byAccount, "accountId");
  transactions.createIndex(INDEXES.byFingerprint, ["accountId", "fingerprint"], { unique: true });
  db.createObjectStore(STORES.balances, { keyPath: "id" }).createIndex(INDEXES.byAccount, "accountId");
  db.createObjectStore(STORES.mappings, { keyPath: "id" }).createIndex(INDEXES.byBank, "bank");
}

export function openDatabase(factory: IDBFactory | undefined): Promise<IDBDatabase> {
  if (!factory) return Promise.reject(new Error(UNAVAILABLE_MESSAGE));
  const opening = factory.open(DB_NAME, DB_VERSION);
  opening.onupgradeneeded = () => upgrade(opening.result);
  return request(opening);
}
