import type { StateDocument, PutStateRequest } from "../../instance/api/contract";
import type { PutResult } from "../../instance/api/stateApi";
import type { CacheStorage } from "../../instance/cache/instanceCache";
import type { InstanceStatus } from "../../instance/status/instanceStatus.types";
import type { StorageAdapter } from "./storageAdapter.types";

export type LoadResult = "ok" | "offline" | "unauthorized";

export interface InstanceAdapterDeps {
  api: {
    getState: () => Promise<StateDocument>;
    putState: (body: PutStateRequest, options?: { keepalive?: boolean }) => Promise<PutResult>;
  };
  cache: CacheStorage;
  getUser?: () => string | null;
  debounceMs?: number;
  now?: () => Date;
  onStatus: (patch: Partial<InstanceStatus>) => void;
  onRemoteDocument: () => void;
}

export interface InstanceAdapter extends StorageAdapter {
  kind: "instance";
  loadRemote: () => Promise<LoadResult>;
  applyDocument: (doc: StateDocument) => void;
  flush: () => Promise<void>;
  suspend: () => void;
  resume: () => void;
  clear: () => void;
  setOffline: () => void;
  hasCache: () => boolean;
  dispose: () => void;
}
