import { useStore } from "zustand";
import { instanceStatusStore } from "./instanceStatus.store";
import type { InstanceStatus } from "./instanceStatus.types";

export function useInstanceStatus<T>(selector: (status: InstanceStatus) => T): T {
  return useStore(instanceStatusStore, selector);
}
