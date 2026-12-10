import { appStorage } from "../safeStorage";
import type { StorageAdapter } from "./storageAdapter.types";

export const localAdapter: StorageAdapter = { kind: "local", storage: appStorage.storage };
