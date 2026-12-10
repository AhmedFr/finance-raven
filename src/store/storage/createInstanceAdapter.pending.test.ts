import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { INSTANCE_PENDING_KEY } from "../../instance/instance.constants";
import { baseState, fakeAdapterApi, memoryCache, persisted, stateDoc } from "../../instance/testing/instanceFixtures";
import { createInstanceAdapter } from "./createInstanceAdapter";
import { canonicalJson } from "./canonicalJson";
import { fnv1a } from "./fnv1a";

function setup(initialUser: string | null = "a@x.fr") {
  let user = initialUser;
  const api = fakeAdapterApi();
  const cache = memoryCache();
  const onStatus = vi.fn();
  const onRemoteDocument = vi.fn();
  const adapter = createInstanceAdapter({ api, cache, onStatus, onRemoteDocument, debounceMs: 800, getUser: () => user });
  const pending = () => {
    const raw = cache.map.get(INSTANCE_PENDING_KEY);
    return raw ? JSON.parse(raw) : null;
  };
  const writeOldPending = (baseRevision: number, patch: Record<string, unknown>, extra: Record<string, unknown> = {}) =>
    cache.map.set(
      INSTANCE_PENDING_KEY,
      JSON.stringify({
        baseRevision,
        user: "a@x.fr",
        inFlight: null,
        schemaVersion: 3,
        state: { ...baseState(), ...patch },
        savedAt: "2026-10-09T10:00:00.000Z",
        ...extra,
      }),
    );
  const signIn = (next: string | null) => {
    user = next;
  };
  return { api, cache, onStatus, onRemoteDocument, adapter, pending, writeOldPending, signIn };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("pending edit cache", () => {
  it("writes the pending edit on submit with the base revision", async () => {
    const { adapter, pending } = setup();
    await adapter.loadRemote();
    adapter.storage.setItem("k", persisted({ lastExportAt: "a" }));
    expect(pending()).toMatchObject({ baseRevision: 1, schemaVersion: 3, state: { lastExportAt: "a" } });
  });

  it("clears it after a successful PUT", async () => {
    const { adapter, pending } = setup();
    await adapter.loadRemote();
    adapter.storage.setItem("k", persisted({ lastExportAt: "a" }));
    await vi.advanceTimersByTimeAsync(800);
    expect(pending()).toBeNull();
  });

  it("keeps it when a newer edit arrives while the PUT is in flight", async () => {
    const { api, adapter, pending } = setup();
    await adapter.loadRemote();
    let release: () => void = () => undefined;
    api.putState.mockImplementationOnce(
      () => new Promise((resolve) => (release = () => resolve({ kind: "ok", revision: 2, updatedAt: "x" }))),
    );
    adapter.storage.setItem("k", persisted({ lastExportAt: "a" }));
    await vi.advanceTimersByTimeAsync(800);
    adapter.storage.setItem("k", persisted({ lastExportAt: "b" }));
    expect(pending()).toMatchObject({ baseRevision: 1, user: "a@x.fr", inFlight: { revision: 2 }, state: { lastExportAt: "b" } });
    release();
    await vi.advanceTimersByTimeAsync(0);
    expect(pending()).toMatchObject({ state: { lastExportAt: "b" } });
  });

  it("clears it on conflict", async () => {
    const { api, adapter, pending } = setup();
    await adapter.loadRemote();
    api.putState.mockResolvedValueOnce({ kind: "conflict", current: stateDoc(7) });
    adapter.storage.setItem("k", persisted({ lastExportAt: "mine" }));
    await vi.advanceTimersByTimeAsync(800);
    expect(pending()).toBeNull();
  });

  it("clears it on clear()", async () => {
    const { adapter, pending } = setup();
    await adapter.loadRemote();
    adapter.storage.setItem("k", persisted({ lastExportAt: "a" }));
    adapter.clear();
    expect(pending()).toBeNull();
  });

  it("clears it when the edit goes back to the synced state", async () => {
    const { adapter, pending } = setup();
    await adapter.loadRemote();
    adapter.storage.setItem("k", persisted({ lastExportAt: "a" }));
    adapter.storage.setItem("k", persisted());
    expect(pending()).toBeNull();
  });
});

describe("reload with a pending edit", () => {
  it("reapplies and pushes it when the server is still at the base revision", async () => {
    const { api, adapter, cache, pending, writeOldPending, onStatus } = setup();
    writeOldPending(1, { lastExportAt: "mine" });
    await adapter.loadRemote();
    expect(JSON.parse(cache.map.get("finance-raven:instance-cache") ?? "{}")).toMatchObject({ revision: 1, state: { lastExportAt: "mine" } });
    expect(JSON.parse((adapter.storage.getItem("k") as string | null) ?? "{}").state.lastExportAt).toBe("mine");
    await vi.advanceTimersByTimeAsync(800);
    expect(api.putState).toHaveBeenCalledTimes(1);
    expect(api.putState.mock.calls[0][0]).toMatchObject({ baseRevision: 1, data: { lastExportAt: "mine" } });
    expect(pending()).toBeNull();
    expect(onStatus).not.toHaveBeenCalledWith(expect.objectContaining({ notice: expect.anything() }));
  });

  it("keeps the server document and raises pending_lost when the server moved on", async () => {
    const { api, adapter, pending, writeOldPending, onStatus } = setup();
    api.getState.mockResolvedValue(stateDoc(4, { lastExportAt: "remote" }));
    writeOldPending(1, { lastExportAt: "mine" });
    await adapter.loadRemote();
    await vi.advanceTimersByTimeAsync(2000);
    expect(api.putState).not.toHaveBeenCalled();
    expect(JSON.parse((adapter.storage.getItem("k") as string | null) ?? "{}").state.lastExportAt).toBe("remote");
    expect(onStatus).toHaveBeenCalledWith(expect.objectContaining({ notice: expect.objectContaining({ kind: "pending_lost" }) }));
    expect(pending()).toBeNull();
  });

  it("only clears it when the server already holds the same data", async () => {
    const { api, adapter, pending, writeOldPending, onStatus } = setup();
    api.getState.mockResolvedValue(stateDoc(2, { lastExportAt: "mine" }));
    writeOldPending(1, { lastExportAt: "mine" });
    await adapter.loadRemote();
    await vi.advanceTimersByTimeAsync(2000);
    expect(api.putState).not.toHaveBeenCalled();
    expect(onStatus).not.toHaveBeenCalledWith(expect.objectContaining({ notice: expect.anything() }));
    expect(pending()).toBeNull();
  });

  it("ignores a corrupt pending entry", async () => {
    const { api, adapter, cache } = setup();
    cache.map.set(INSTANCE_PENDING_KEY, "{broken");
    await adapter.loadRemote();
    await vi.advanceTimersByTimeAsync(2000);
    expect(api.putState).not.toHaveBeenCalled();
  });
});

describe("reload with an in-flight PUT recorded", () => {
  const hashOf = (patch: Record<string, unknown>) => fnv1a(canonicalJson({ ...baseState(), ...patch }));

  it("reapplies when the in-flight PUT never landed (server at the confirmed base)", async () => {
    const { api, adapter, writeOldPending } = setup();
    writeOldPending(1, { lastExportAt: "b" }, { inFlight: { revision: 2, hash: hashOf({ lastExportAt: "a" }) } });
    await adapter.loadRemote();
    await vi.advanceTimersByTimeAsync(800);
    expect(api.putState.mock.calls[0][0]).toMatchObject({ baseRevision: 1, data: { lastExportAt: "b" } });
  });

  it("reapplies on top of the in-flight revision when it landed with the same data", async () => {
    const { api, adapter, writeOldPending } = setup();
    api.getState.mockResolvedValue(stateDoc(2, { lastExportAt: "a" }));
    writeOldPending(1, { lastExportAt: "b" }, { inFlight: { revision: 2, hash: hashOf({ lastExportAt: "a" }) } });
    await adapter.loadRemote();
    await vi.advanceTimersByTimeAsync(800);
    expect(api.putState.mock.calls[0][0]).toMatchObject({ baseRevision: 2, data: { lastExportAt: "b" } });
  });

  it("raises pending_lost when the revision matches the in-flight one but the data differs", async () => {
    const { api, adapter, writeOldPending, onStatus } = setup();
    api.getState.mockResolvedValue(stateDoc(2, { lastExportAt: "other" }));
    writeOldPending(1, { lastExportAt: "b" }, { inFlight: { revision: 2, hash: hashOf({ lastExportAt: "a" }) } });
    await adapter.loadRemote();
    await vi.advanceTimersByTimeAsync(2000);
    expect(api.putState).not.toHaveBeenCalled();
    expect(onStatus).toHaveBeenCalledWith(expect.objectContaining({ notice: expect.objectContaining({ kind: "pending_lost" }) }));
  });

  it("raises pending_lost when the server is past both revisions", async () => {
    const { api, adapter, writeOldPending, onStatus } = setup();
    api.getState.mockResolvedValue(stateDoc(5, { lastExportAt: "other" }));
    writeOldPending(1, { lastExportAt: "b" }, { inFlight: { revision: 2, hash: hashOf({ lastExportAt: "a" }) } });
    await adapter.loadRemote();
    expect(onStatus).toHaveBeenCalledWith(expect.objectContaining({ notice: expect.objectContaining({ kind: "pending_lost" }) }));
  });
});

describe("pending edit owner", () => {
  it("stores the signed in user", async () => {
    const { adapter, pending } = setup("a@x.fr");
    await adapter.loadRemote();
    adapter.storage.setItem("k", persisted({ lastExportAt: "a" }));
    expect(pending()).toMatchObject({ user: "a@x.fr" });
  });

  it("does not store a pending edit without a known user", async () => {
    const { adapter, pending } = setup(null);
    await adapter.loadRemote();
    adapter.storage.setItem("k", persisted({ lastExportAt: "a" }));
    expect(pending()).toBeNull();
  });

  it("ignores and clears a pending edit of another user", async () => {
    const { api, adapter, pending, writeOldPending, signIn, onStatus } = setup("a@x.fr");
    writeOldPending(1, { lastExportAt: "mine" });
    signIn("b@x.fr");
    await adapter.loadRemote();
    await vi.advanceTimersByTimeAsync(2000);
    expect(api.putState).not.toHaveBeenCalled();
    expect(pending()).toBeNull();
    expect(JSON.parse((adapter.storage.getItem("k") as string | null) ?? "{}").state.lastExportAt).not.toBe("mine");
    expect(onStatus).not.toHaveBeenCalledWith(expect.objectContaining({ notice: expect.anything() }));
  });

  it("ignores and clears a pending edit that has no user", async () => {
    const { api, adapter, pending, cache } = setup("a@x.fr");
    cache.map.set(
      INSTANCE_PENDING_KEY,
      JSON.stringify({ baseRevision: 1, schemaVersion: 3, state: { ...baseState(), lastExportAt: "mine" }, savedAt: "2026-10-09T10:00:00.000Z" }),
    );
    await adapter.loadRemote();
    await vi.advanceTimersByTimeAsync(2000);
    expect(api.putState).not.toHaveBeenCalled();
    expect(pending()).toBeNull();
  });
});

describe("leaving the page", () => {
  it("flushes on visibilitychange hidden", async () => {
    const { api, adapter } = setup();
    await adapter.loadRemote();
    adapter.storage.setItem("k", persisted({ lastExportAt: "a" }));
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
    document.dispatchEvent(new Event("visibilitychange"));
    await vi.advanceTimersByTimeAsync(0);
    expect(api.putState).toHaveBeenCalledTimes(1);
    vi.restoreAllMocks();
    adapter.dispose();
  });
});
