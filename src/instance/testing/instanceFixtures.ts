import { vi } from "vitest";
import { initialState } from "../../store/defaults";
import type { InstanceInfo, StateDocument } from "../api/contract";
import type { PutResult } from "../api/stateApi";
import type { CacheStorage } from "../cache/instanceCache";

export const baseState = () => initialState("2026-10-09");

export function stateDoc(revision: number, patch: Record<string, unknown> = {}): StateDocument {
  return { revision, schemaVersion: 3, data: { ...baseState(), ...patch } as StateDocument["data"], updatedAt: "2026-10-09T10:00:00.000Z" };
}

export function persisted(patch: Record<string, unknown> = {}): string {
  return JSON.stringify({ state: { ...baseState(), ...patch }, version: 3 });
}

export function memoryCache(): CacheStorage & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
  };
}

export function instanceInfo(patch: Partial<InstanceInfo> = {}): InstanceInfo {
  return {
    app: "finance-raven",
    mode: "instance",
    version: "0.1.0",
    setupRequired: false,
    setupTokenRequired: false,
    passkeyAvailable: false,
    user: null,
    ...patch,
  };
}

export function fakeAdapterApi() {
  return {
    getState: vi.fn<() => Promise<StateDocument>>(async () => stateDoc(1)),
    putState: vi.fn<(body: { baseRevision: number }, o?: { keepalive?: boolean }) => Promise<PutResult>>(async (body) => ({
      kind: "ok",
      revision: body.baseRevision + 1,
      updatedAt: "2026-10-09T11:00:00.000Z",
    })),
  };
}

export function jsonResponse(body: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" }, ...init });
}
