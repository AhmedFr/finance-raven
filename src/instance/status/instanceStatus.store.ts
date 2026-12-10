import { createStore } from "zustand/vanilla";
import type { InstanceStatus } from "./instanceStatus.types";

export const INITIAL_STATUS: InstanceStatus = {
  mode: "local",
  phase: "booting",
  info: null,
  user: null,
  sync: "idle",
  lastSavedAt: null,
  notice: null,
};

export function createStatusStore() {
  return createStore<InstanceStatus>(() => ({ ...INITIAL_STATUS }));
}

export type StatusStore = ReturnType<typeof createStatusStore>;

export const instanceStatusStore = createStatusStore();
