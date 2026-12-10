import type { PutStateRequest, StateDocument } from "../../instance/api/contract";
import { writeCache } from "../../instance/cache/instanceCache";
import { clearPending, writePending } from "../../instance/cache/pendingCache";
import { KEEPALIVE_MAX_BYTES } from "../../instance/instance.constants";
import { canonicalJson } from "./canonicalJson";
import { fnv1a } from "./fnv1a";
import type { InstanceAdapterDeps } from "./instanceAdapter.types";
import type { PersistedValue } from "./parsePersisted";
import { canWrite, type SyncState } from "./syncState";

interface Job extends PersistedValue {
  json: string;
}

export interface PutQueueOptions {
  deps: InstanceAdapterDeps;
  state: SyncState;
  debounceMs: number;
  now: () => Date;
  onConflict: (current: StateDocument) => void;
  onError: (error: unknown) => void;
}

const byteLength = (text: string) => new TextEncoder().encode(text).length;

export function createPutQueue({ deps, state, debounceMs, now, onConflict, onError }: PutQueueOptions) {
  let pending: Job | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let chain: Promise<void> = Promise.resolve();
  let inFlight: { revision: number; hash: string } | null = null;

  const stopTimer = () => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
  };

  async function putPending(): Promise<void> {
    const job = pending;
    if (!job || !canWrite(state)) return;
    pending = null;
    if (job.json === state.lastSynced) return;
    const body: PutStateRequest = { baseRevision: state.revision, schemaVersion: job.version, data: job.state as PutStateRequest["data"] };
    const keepalive = byteLength(JSON.stringify(body)) < KEEPALIVE_MAX_BYTES;
    const startedAt = state.epoch;
    deps.onStatus({ sync: "saving" });
    inFlight = { revision: state.revision + 1, hash: fnv1a(job.json) };
    try {
      const result = await deps.api.putState(body, { keepalive });
      inFlight = null;
      if (state.epoch !== startedAt) return;
      if (result.kind === "conflict") {
        clearPending(deps.cache);
        return onConflict(result.current);
      }
      state.revision = result.revision;
      state.lastSynced = job.json;
      writeCache(deps.cache, { revision: state.revision, schemaVersion: job.version, state: job.state, savedAt: now().toISOString() });
      if (!pending && timer === null) clearPending(deps.cache);
      deps.onStatus({ sync: pending || timer !== null ? "saving" : "saved", lastSavedAt: result.updatedAt });
    } catch (error) {
      inFlight = null;
      if (state.epoch === startedAt) onError(error);
    }
  }

  const flush = (): Promise<void> => {
    stopTimer();
    chain = chain.then(putPending);
    return chain;
  };

  return {
    submit(parsed: PersistedValue): void {
      const json = canonicalJson(parsed.state);
      if (json === state.lastSynced) {
        pending = null;
        clearPending(deps.cache);
        return stopTimer();
      }
      pending = { ...parsed, json };
      const user = deps.getUser?.() ?? null;
      if (user === null) clearPending(deps.cache);
      else
        writePending(deps.cache, {
          user,
          baseRevision: state.revision,
          inFlight,
          schemaVersion: parsed.version,
          state: parsed.state as Record<string, unknown>,
          savedAt: now().toISOString(),
        });
      stopTimer();
      timer = setTimeout(() => {
        timer = null;
        void flush();
      }, debounceMs);
    },
    discard(): void {
      stopTimer();
      pending = null;
    },
    hasWork: () => pending !== null || timer !== null,
    flush,
  };
}

export type PutQueue = ReturnType<typeof createPutQueue>;
