import type { StateStorage } from "zustand/middleware";

export interface StorageAdapter {
  kind: "local" | "instance";
  storage: StateStorage;
}
