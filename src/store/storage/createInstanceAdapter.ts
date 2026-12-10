import { isApiError } from "../../instance/api/apiError";
import type { PutStateRequest, StateDocument } from "../../instance/api/contract";
import { clearCache, readCache, writeCache } from "../../instance/cache/instanceCache";
import { KEEPALIVE_MAX_BYTES, SAVE_DEBOUNCE_MS } from "../../instance/instance.constants";
import { notice } from "../../instance/status/notices.constants";
import { listenToBrowser } from "./adapterEvents";
import { canonicalJson } from "./canonicalJson";
import type { InstanceAdapter, InstanceAdapterDeps, LoadResult } from "./instanceAdapter.types";
import { parsePersisted, type PersistedValue } from "./parsePersisted";

interface Job extends PersistedValue {
  json: string;
}

export function createInstanceAdapter(deps: InstanceAdapterDeps): InstanceAdapter {
  const debounceMs = deps.debounceMs ?? SAVE_DEBOUNCE_MS;
  const now = deps.now ?? (() => new Date());
  let revision = 0;
  let lastSynced: string | null = null;
  let pending: Job | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let chain: Promise<void> = Promise.resolve();
  let suspended = false;
  let offline = false;
  let blocked = false;
  let epoch = 0;

  const stopTimer = () => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
  };
  const enqueue = (keepalive: boolean) => {
    chain = chain.then(() => putPending(keepalive));
    return chain;
  };
  const schedule = () => {
    stopTimer();
    timer = setTimeout(() => {
      timer = null;
      void enqueue(false);
    }, debounceMs);
  };

  const applyDocument = (doc: StateDocument) => {
    epoch += 1;
    stopTimer();
    pending = null;
    revision = doc.revision;
    if (doc.data) {
      lastSynced = canonicalJson(doc.data);
      writeCache(deps.cache, { revision: doc.revision, schemaVersion: doc.schemaVersion, state: doc.data, savedAt: now().toISOString() });
    } else {
      lastSynced = null;
      clearCache(deps.cache);
    }
  };

  const suspend = () => {
    epoch += 1;
    suspended = true;
    stopTimer();
    pending = null;
  };

  const handleUnauthorized = () => {
    suspend();
    deps.onStatus({ phase: "login", user: null, sync: "idle", notice: notice("session_expired") });
  };

  const goOffline = () => {
    offline = true;
    stopTimer();
    pending = null;
    deps.onStatus({ sync: "offline" });
  };

  const handleError = (error: unknown) => {
    if (!isApiError(error)) return deps.onStatus({ sync: "error", notice: notice("save_failed") });
    if (error.code === "network") return goOffline();
    if (error.status === 401) return handleUnauthorized();
    if (error.code === "schema_mismatch") {
      blocked = true;
      return deps.onStatus({ sync: "error", notice: notice("schema_mismatch") });
    }
    deps.onStatus({ sync: "error", notice: notice("save_failed") });
  };

  async function putPending(keepalive: boolean): Promise<void> {
    const job = pending;
    if (!job || suspended || offline || blocked) return;
    if (job.json === lastSynced) {
      pending = null;
      return;
    }
    pending = null;
    const body: PutStateRequest = { baseRevision: revision, schemaVersion: job.version, data: job.state as PutStateRequest["data"] };
    const small = keepalive && JSON.stringify(body).length < KEEPALIVE_MAX_BYTES;
    const startedAt = epoch;
    deps.onStatus({ sync: "saving" });
    try {
      const result = await deps.api.putState(body, { keepalive: small });
      if (epoch !== startedAt) return;
      if (result.kind === "conflict") {
        applyDocument(result.current);
        deps.onStatus({ sync: "idle", notice: notice("conflict") });
        return deps.onRemoteDocument();
      }
      revision = result.revision;
      lastSynced = job.json;
      writeCache(deps.cache, { revision, schemaVersion: job.version, state: job.state, savedAt: now().toISOString() });
      deps.onStatus({ sync: pending || timer !== null ? "saving" : "saved", lastSavedAt: result.updatedAt });
    } catch (error) {
      if (epoch === startedAt) handleError(error);
    }
  }

  const loadRemote = async (): Promise<LoadResult> => {
    try {
      applyDocument(await deps.api.getState());
      offline = false;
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

  const reloadAfterOffline = async () => {
    if (!offline || suspended) return;
    const result = await loadRemote().catch(() => "offline" as const);
    if (result === "ok") deps.onRemoteDocument();
    else if (result === "unauthorized") handleUnauthorized();
  };

  const stopListening = listenToBrowser({
    onLeave: () => {
      if (pending || timer !== null) {
        stopTimer();
        void enqueue(true);
      }
    },
    onOnline: () => void reloadAfterOffline(),
  });

  return {
    kind: "instance",
    storage: {
      getItem: () => {
        const cached = readCache(deps.cache);
        return cached ? JSON.stringify({ state: cached.state, version: cached.schemaVersion }) : null;
      },
      setItem: (_name, value) => {
        if (suspended || offline || blocked) return;
        const parsed = parsePersisted(value);
        if (!parsed) return;
        const json = canonicalJson(parsed.state);
        if (json === lastSynced) {
          pending = null;
          return stopTimer();
        }
        pending = { ...parsed, json };
        schedule();
      },
      removeItem: () => undefined,
    },
    loadRemote,
    applyDocument,
    flush: () => {
      stopTimer();
      return enqueue(true);
    },
    suspend,
    resume: () => {
      suspended = false;
    },
    clear: () => {
      epoch += 1;
      stopTimer();
      pending = null;
      revision = 0;
      lastSynced = null;
      clearCache(deps.cache);
    },
    setOffline: goOffline,
    hasCache: () => readCache(deps.cache) !== null,
    dispose: () => {
      stopTimer();
      stopListening();
    },
  };
}
