import { isApiError } from "../../instance/api/apiError";
import { readPending, type PendingEdit } from "../../instance/cache/pendingCache";
import type { StateDocument } from "../../instance/api/contract";
import { notice } from "../../instance/status/notices.constants";
import { canonicalJson } from "./canonicalJson";
import { fnv1a } from "./fnv1a";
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

  const landedOnPending = (pending: PendingEdit, doc: StateDocument) => {
    if (doc.revision === pending.baseRevision) return true;
    const flight = pending.inFlight;
    return flight !== null && doc.revision === flight.revision && doc.data !== null && fnv1a(canonicalJson(doc.data)) === flight.hash;
  };

  const settlePending = (pending: PendingEdit, doc: StateDocument) => {
    if (doc.data && canonicalJson(pending.state) === canonicalJson(doc.data)) return;
    if (doc.schemaVersion === pending.schemaVersion && landedOnPending(pending, doc)) return reapply(pending, doc);
    deps.onStatus({ notice: notice("pending_lost") });
  };

  const loadRemote = async (): Promise<LoadResult> => {
    try {
      const doc = await deps.api.getState();
      const stored = readPending(deps.cache);
      const user = deps.getUser?.() ?? null;
      const pending = stored && user !== null && stored.user === user ? stored : null;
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
