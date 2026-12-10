import { STORAGE_KEY } from "../../store/appStore.constants";
import { INSTANCE_MODE_VALUE, MODE_STORAGE_KEY } from "../instance.constants";
import type { AppMode } from "../status/instanceStatus.types";

export function resolveInitialMode(storage: Pick<Storage, "getItem">): AppMode | "unknown" {
  if (storage.getItem(MODE_STORAGE_KEY) === INSTANCE_MODE_VALUE) return "instance";
  if (storage.getItem(STORAGE_KEY) !== null) return "local";
  return "unknown";
}

export function rememberInstanceMode(storage: Pick<Storage, "setItem">): void {
  storage.setItem(MODE_STORAGE_KEY, INSTANCE_MODE_VALUE);
}
