export function request<T>(source: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    source.onsuccess = () => resolve(source.result);
    source.onerror = () => reject(source.error);
  });
}

export function transactionDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new DOMException("Transaction annulée", "AbortError"));
  });
}

export function addOrSkip(store: IDBObjectStore, value: unknown): Promise<boolean> {
  return new Promise((resolve) => {
    const source = store.add(value);
    source.onsuccess = () => resolve(true);
    source.onerror = (event) => {
      if (source.error?.name !== "ConstraintError") return resolve(false);
      event.preventDefault();
      event.stopPropagation();
      resolve(false);
    };
  });
}
