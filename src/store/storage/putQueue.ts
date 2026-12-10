import type { PutStateRequest, StateDocument } from "../../instance/api/contract";
import { writeCache } from "../../instance/cache/instanceCache";
import { KEEPALIVE_MAX_BYTES } from "../../instance/instance.constants";
import { canonicalJson } from "./canonicalJson";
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
    try {
      const result = await deps.api.putState(body, { keepalive });
      if (state.epoch !== startedAt) return;
      if (result.kind === "conflict") return onConflict(result.current);
      state.revision = result.revision;
      state.lastSynced = job.json;
      writeCache(deps.cache, { revision: state.revision, schemaVersion: job.version, state: job.state, savedAt: now().toISOString() });
      deps.onStatus({ sync: pending || timer !== null ? "saving" : "saved", lastSavedAt: result.updatedAt });
    } catch (error) {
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
        return stopTimer();
      }
      pending = { ...parsed, json };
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
