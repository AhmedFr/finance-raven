import { isApiError } from "../../instance/api/apiError";
import type { StateDocument } from "../../instance/api/contract";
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
}

export function createRemoteLoader({ deps, state, recovery, applyDocument, goOffline, unauthorized }: RemoteLoaderOptions) {
  let reloading = false;

  const loadRemote = async (): Promise<LoadResult> => {
    try {
      applyDocument(await deps.api.getState());
      state.offline = false;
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
