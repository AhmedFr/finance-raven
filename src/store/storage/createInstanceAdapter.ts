import type { StateDocument } from "../../instance/api/contract";
import { clearCache, readCache, writeCache } from "../../instance/cache/instanceCache";
import { SAVE_DEBOUNCE_MS } from "../../instance/instance.constants";
import { notice } from "../../instance/status/notices.constants";
import { clearPending } from "../../instance/cache/pendingCache";
import { listenToBrowser } from "./adapterEvents";
import { canonicalJson } from "./canonicalJson";
import { createErrorHandler } from "./errorHandler";
import type { InstanceAdapter, InstanceAdapterDeps } from "./instanceAdapter.types";
import { createOfflineRecovery } from "./offlineRecovery";
import { parsePersisted } from "./parsePersisted";
import { createPutQueue } from "./putQueue";
import { createRemoteLoader } from "./remoteLoader";
import { canWrite, createSyncState } from "./syncState";

export function createInstanceAdapter(deps: InstanceAdapterDeps): InstanceAdapter {
  const now = deps.now ?? (() => new Date());
  const state = createSyncState();

  const applyDocument = (doc: StateDocument) => {
    state.epoch += 1;
    queue.discard();
    clearPending(deps.cache);
    state.revision = doc.revision;
    if (doc.data) {
      state.lastSynced = canonicalJson(doc.data);
      writeCache(deps.cache, { revision: doc.revision, schemaVersion: doc.schemaVersion, state: doc.data, savedAt: now().toISOString() });
    } else {
      state.lastSynced = null;
      clearCache(deps.cache);
    }
  };

  const suspend = () => {
    state.epoch += 1;
    state.suspended = true;
    queue.discard();
    recovery.stop();
  };

  const goOffline = () => {
    state.offline = true;
    queue.discard();
    deps.onStatus({ sync: "offline" });
    if (!state.suspended) recovery.start();
  };

  const unauthorized = () => {
    suspend();
    deps.onStatus({ phase: "login", user: null, sync: "idle", notice: notice("session_expired") });
  };

  const handleError = createErrorHandler({ deps, state, goOffline, unauthorized });

  const queue = createPutQueue({
    deps,
    state,
    debounceMs: deps.debounceMs ?? SAVE_DEBOUNCE_MS,
    now,
    onConflict: (current) => {
      applyDocument(current);
      deps.onStatus({ sync: "idle", notice: notice("conflict") });
      deps.onRemoteDocument();
    },
    onError: handleError,
  });

  const recovery = createOfflineRecovery(() => void reloadAfterOffline());

  const { loadRemote, reloadAfterOffline } = createRemoteLoader({
    deps,
    state,
    recovery,
    applyDocument,
    goOffline,
    unauthorized,
    reapply: (pending, doc) => {
      writeCache(deps.cache, { revision: doc.revision, schemaVersion: pending.schemaVersion, state: pending.state, savedAt: pending.savedAt });
      queue.submit({ state: pending.state, version: pending.schemaVersion });
    },
  });

  const stopListening = listenToBrowser({
    onLeave: () => {
      if (queue.hasWork()) void queue.flush();
    },
    onReturn: () => void reloadAfterOffline(),
  });

  return {
    kind: "instance",
    storage: {
      getItem: () => {
        const cached = readCache(deps.cache);
        return cached ? JSON.stringify({ state: cached.state, version: cached.schemaVersion }) : null;
      },
      setItem: (_name, value) => {
        if (!canWrite(state)) return;
        const parsed = parsePersisted(value);
        if (parsed) queue.submit(parsed);
      },
      removeItem: () => undefined,
    },
    loadRemote,
    applyDocument,
    flush: queue.flush,
    suspend,
    resume: () => {
      state.suspended = false;
      if (state.offline) recovery.start();
    },
    clear: () => {
      state.epoch += 1;
      queue.discard();
      recovery.stop();
      state.revision = 0;
      state.lastSynced = null;
      state.offline = false;
      state.blocked = false;
      clearCache(deps.cache);
      clearPending(deps.cache);
    },
    setOffline: goOffline,
    hasCache: () => readCache(deps.cache) !== null,
    dispose: () => {
      queue.discard();
      recovery.stop();
      stopListening();
    },
  };
}
