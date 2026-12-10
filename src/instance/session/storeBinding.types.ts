import type { StateStorage } from "zustand/middleware";

export interface StoreBinding {
  setStorage: (storage: StateStorage) => void;
  rehydrate: () => Promise<void> | void;
  reset: () => void;
}
