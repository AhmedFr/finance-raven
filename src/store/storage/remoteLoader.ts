import { isApiError } from "../../instance/api/apiError";
import { readPending, type PendingEdit } from "../../instance/cache/pendingCache";
import type { StateDocument } from "../../instance/api/contract";
import { notice } from "../../instance/status/notices.constants";
import { canonicalJson } from "./canonicalJson";
import type { InstanceAdapterDeps, LoadResult } from "./instanceAdapter.types";
import type { createOfflineRecovery } from "./offlineRecovery";
import type { SyncState } from "./syncState";

export interface RemoteLoaderOptions {
  deps: InstanceAdapterDeps;
  state: SyncState;
  recovery: ReturnType<typeof createOfflineRecovery>;
  applyDocument: (doc: StateDocument) => void;
  goOffline: () => void;
  unauthorized: () => void;
  reapply: (pending: PendingEdit, doc: StateDocument) => void;
}

export function createRemoteLoader({ deps, state, recovery, applyDocument, goOffline, unauthorized, reapply }: RemoteLoaderOptions) {
  let reloading = false;

  const settlePending = (pending: PendingEdit, doc: StateDocument) => {
    if (doc.data && canonicalJson(pending.state) === canonicalJson(doc.data)) return;
    if (doc.revision === pending.baseRevision && doc.schemaVersion === pending.schemaVersion) return reapply(pending, doc);
    deps.onStatus({ notice: notice("pending_lost") });
  };

  const loadRemote = async (): Promise<LoadResult> => {
    try {
      const doc = await deps.api.getState();
      const pending = readPending(deps.cache);
      applyDocument(doc);
      state.offline = false;
      if (pending) settlePending(pending, doc);
      recovery.stop();
      deps.onStatus({ sync: "idle" });
      return "ok";
    } catch (error) {
      if (!isApiError(error)) throw error;
      if (error.code === "network") {
        goOffline();
        return "offline";
      }
      if (error.status === 401) return "unauthorized";
      throw error;
    }
  };

  const reloadAfterOffline = async (): Promise<void> => {
    if (!state.offline || state.suspended || reloading) return;
    reloading = true;
    try {
      const result = await loadRemote().catch(() => "offline" as const);
      if (result === "ok") deps.onRemoteDocument();
      else if (result === "unauthorized") unauthorized();
      else if (state.offline && !state.suspended) recovery.start();
    } finally {
      reloading = false;
    }
  };

  return { loadRemote, reloadAfterOffline };
}
