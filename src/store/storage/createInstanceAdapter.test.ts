import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../../instance/api/apiError";
import { INSTANCE_CACHE_KEY } from "../../instance/instance.constants";
import { fakeAdapterApi, memoryCache, persisted, stateDoc } from "../../instance/testing/instanceFixtures";
import { createInstanceAdapter } from "./createInstanceAdapter";

function setup() {
  const api = fakeAdapterApi();
  const cache = memoryCache();
  const onStatus = vi.fn();
  const onRemoteDocument = vi.fn();
  const adapter = createInstanceAdapter({ api, cache, onStatus, onRemoteDocument, debounceMs: 800 });
  return { api, cache, onStatus, onRemoteDocument, adapter };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("instance adapter", () => {
  it("coalesces edits into one PUT with the right base revision", async () => {
    const { api, adapter } = setup();
    await adapter.loadRemote();
    adapter.storage.setItem("k", persisted({ lastExportAt: "a" }));
    adapter.storage.setItem("k", persisted({ lastExportAt: "b" }));
    await vi.advanceTimersByTimeAsync(799);
    expect(api.putState).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(2);
    expect(api.putState).toHaveBeenCalledTimes(1);
    expect(api.putState.mock.calls[0][0]).toMatchObject({ baseRevision: 1, schemaVersion: 3, data: { lastExportAt: "b" } });
  });

  it("advances the revision and the cache after a 200", async () => {
    const { api, adapter, cache } = setup();
    await adapter.loadRemote();
    adapter.storage.setItem("k", persisted({ lastExportAt: "a" }));
    await vi.advanceTimersByTimeAsync(800);
    adapter.storage.setItem("k", persisted({ lastExportAt: "b" }));
    await vi.advanceTimersByTimeAsync(800);
    expect(api.putState.mock.calls[1][0].baseRevision).toBe(2);
    expect(JSON.parse(cache.map.get(INSTANCE_CACHE_KEY) ?? "{}")).toMatchObject({ revision: 3, state: { lastExportAt: "b" } });
  });

  it("skips JSON identical to the last synced one", async () => {
    const { api, adapter } = setup();
    await adapter.loadRemote();
    adapter.storage.setItem("k", persisted());
    await vi.advanceTimersByTimeAsync(2000);
    expect(api.putState).not.toHaveBeenCalled();
  });

  it("applies the server document on 409 and raises the conflict notice", async () => {
    const { api, adapter, onStatus, onRemoteDocument, cache } = setup();
    await adapter.loadRemote();
    api.putState.mockResolvedValueOnce({ kind: "conflict", current: stateDoc(7, { lastExportAt: "remote" }) });
    adapter.storage.setItem("k", persisted({ lastExportAt: "mine" }));
    await vi.advanceTimersByTimeAsync(800);
    expect(onStatus).toHaveBeenCalledWith(expect.objectContaining({ notice: expect.objectContaining({ kind: "conflict" }) }));
    expect(onRemoteDocument).toHaveBeenCalledTimes(1);
    expect(JSON.parse(cache.map.get(INSTANCE_CACHE_KEY) ?? "{}")).toMatchObject({ revision: 7, state: { lastExportAt: "remote" } });
  });

  it("suspends on 401 and raises session_expired", async () => {
    const { api, adapter, onStatus } = setup();
    await adapter.loadRemote();
    api.putState.mockRejectedValueOnce(new ApiError(401, "unauthorized", "x"));
    adapter.storage.setItem("k", persisted({ lastExportAt: "a" }));
    await vi.advanceTimersByTimeAsync(800);
    expect(onStatus).toHaveBeenCalledWith(expect.objectContaining({ phase: "login", notice: expect.objectContaining({ kind: "session_expired" }) }));
    adapter.storage.setItem("k", persisted({ lastExportAt: "b" }));
    await vi.advanceTimersByTimeAsync(2000);
    expect(api.putState).toHaveBeenCalledTimes(1);
  });

  it("raises schema_mismatch on a 400 schema_mismatch", async () => {
    const { api, adapter, onStatus } = setup();
    await adapter.loadRemote();
    api.putState.mockRejectedValueOnce(new ApiError(400, "schema_mismatch", "x"));
    adapter.storage.setItem("k", persisted({ lastExportAt: "a" }));
    await vi.advanceTimersByTimeAsync(800);
    expect(onStatus).toHaveBeenCalledWith(expect.objectContaining({ notice: expect.objectContaining({ kind: "schema_mismatch" }) }));
  });

  it("goes offline on a network error, stops sending, and reloads on online", async () => {
    const { api, adapter, onStatus, onRemoteDocument } = setup();
    await adapter.loadRemote();
    api.putState.mockRejectedValueOnce(new ApiError(0, "network", "x"));
    adapter.storage.setItem("k", persisted({ lastExportAt: "a" }));
    await vi.advanceTimersByTimeAsync(800);
    expect(onStatus).toHaveBeenCalledWith({ sync: "offline" });
    adapter.storage.setItem("k", persisted({ lastExportAt: "b" }));
    await vi.advanceTimersByTimeAsync(2000);
    expect(api.putState).toHaveBeenCalledTimes(1);
    api.getState.mockResolvedValueOnce(stateDoc(9));
    window.dispatchEvent(new Event("online"));
    await vi.advanceTimersByTimeAsync(0);
    expect(api.getState).toHaveBeenCalledTimes(2);
    expect(onRemoteDocument).toHaveBeenCalledTimes(1);
    adapter.storage.setItem("k", persisted({ lastExportAt: "c" }));
    await vi.advanceTimersByTimeAsync(800);
    expect(api.putState.mock.calls[1][0].baseRevision).toBe(9);
    adapter.dispose();
  });

  it("ignores setItem while suspended", async () => {
    const { api, adapter } = setup();
    await adapter.loadRemote();
    adapter.suspend();
    adapter.storage.setItem("k", persisted({ lastExportAt: "a" }));
    await vi.advanceTimersByTimeAsync(2000);
    expect(api.putState).not.toHaveBeenCalled();
  });

  it("flushes pending work with keepalive when the page is hidden", async () => {
    const { api, adapter } = setup();
    await adapter.loadRemote();
    adapter.storage.setItem("k", persisted({ lastExportAt: "a" }));
    window.dispatchEvent(new Event("pagehide"));
    await vi.advanceTimersByTimeAsync(0);
    expect(api.putState).toHaveBeenCalledTimes(1);
    expect(api.putState.mock.calls[0][1]).toEqual({ keepalive: true });
    adapter.dispose();
  });

  it("serves the cached document through getItem", async () => {
    const { adapter } = setup();
    expect(adapter.storage.getItem("k")).toBeNull();
    await adapter.loadRemote();
    expect(JSON.parse(adapter.storage.getItem("k") as string)).toMatchObject({ version: 3, state: { onboarded: false } });
  });

  it("sends small PUTs with keepalive even on the debounce path", async () => {
    const { api, adapter } = setup();
    await adapter.loadRemote();
    adapter.storage.setItem("k", persisted({ lastExportAt: "a" }));
    await vi.advanceTimersByTimeAsync(800);
    expect(api.putState.mock.calls[0][1]).toEqual({ keepalive: true });
  });

  it("does not use keepalive when the body is over the limit", async () => {
    const { api, adapter } = setup();
    await adapter.loadRemote();
    adapter.storage.setItem("k", persisted({ lastExportAt: "x".repeat(70000) }));
    await vi.advanceTimersByTimeAsync(800);
    expect(api.putState.mock.calls[0][1]).toEqual({ keepalive: false });
  });

  it("never has two PUTs in flight at once", async () => {
    const { api, adapter } = setup();
    await adapter.loadRemote();
    let inFlight = 0;
    let maxInFlight = 0;
    const releases: Array<() => void> = [];
    api.putState.mockImplementation(async (body) => {
      inFlight += 1;
      maxInFlight = Math.max(maxInFlight, inFlight);
      await new Promise<void>((resolve) => releases.push(resolve));
      inFlight -= 1;
      return { kind: "ok", revision: body.baseRevision + 1, updatedAt: "x" };
    });
    adapter.storage.setItem("k", persisted({ lastExportAt: "a" }));
    await vi.advanceTimersByTimeAsync(800);
    adapter.storage.setItem("k", persisted({ lastExportAt: "b" }));
    await vi.advanceTimersByTimeAsync(800);
    window.dispatchEvent(new Event("pagehide"));
    await vi.advanceTimersByTimeAsync(0);
    expect(api.putState).toHaveBeenCalledTimes(1);
    releases[0]();
    await vi.advanceTimersByTimeAsync(0);
    expect(api.putState).toHaveBeenCalledTimes(2);
    releases[1]();
    await vi.advanceTimersByTimeAsync(0);
    expect(maxInFlight).toBe(1);
    expect(api.putState.mock.calls[1][0].baseRevision).toBe(2);
    adapter.dispose();
  });

  it("ignores the result of an in-flight PUT after suspend", async () => {
    const { api, adapter, cache } = setup();
    await adapter.loadRemote();
    let release: () => void = () => undefined;
    api.putState.mockImplementationOnce(async () => {
      await new Promise<void>((resolve) => { release = resolve; });
      return { kind: "ok", revision: 2, updatedAt: "x" };
    });
    adapter.storage.setItem("k", persisted({ lastExportAt: "a" }));
    await vi.advanceTimersByTimeAsync(800);
    adapter.suspend();
    adapter.clear();
    release();
    await vi.advanceTimersByTimeAsync(0);
    expect(cache.map.has(INSTANCE_CACHE_KEY)).toBe(false);
  });

  describe("offline recovery", () => {
    const goOffline = async (adapter: ReturnType<typeof setup>["adapter"], api: ReturnType<typeof setup>["api"]) => {
      await adapter.loadRemote();
      api.putState.mockRejectedValueOnce(new ApiError(0, "network", "x"));
      adapter.storage.setItem("k", persisted({ lastExportAt: "a" }));
      await vi.advanceTimersByTimeAsync(800);
    };

    it("retries with backoff without any online event and recovers", async () => {
      const { api, adapter, onRemoteDocument } = setup();
      await goOffline(adapter, api);
      api.getState.mockRejectedValueOnce(new ApiError(0, "network", "x")).mockRejectedValueOnce(new ApiError(500, "internal", "x"));
      const before = api.getState.mock.calls.length;
      await vi.advanceTimersByTimeAsync(4999);
      expect(api.getState).toHaveBeenCalledTimes(before);
      await vi.advanceTimersByTimeAsync(1);
      expect(api.getState).toHaveBeenCalledTimes(before + 1);
      await vi.advanceTimersByTimeAsync(9999);
      expect(api.getState).toHaveBeenCalledTimes(before + 1);
      await vi.advanceTimersByTimeAsync(1);
      expect(api.getState).toHaveBeenCalledTimes(before + 2);
      await vi.advanceTimersByTimeAsync(30000);
      expect(api.getState).toHaveBeenCalledTimes(before + 3);
      expect(onRemoteDocument).toHaveBeenCalledTimes(1);
      adapter.storage.setItem("k", persisted({ lastExportAt: "b" }));
      await vi.advanceTimersByTimeAsync(800);
      expect(api.putState).toHaveBeenCalledTimes(2);
      await vi.advanceTimersByTimeAsync(120000);
      expect(api.getState).toHaveBeenCalledTimes(before + 3);
      adapter.dispose();
    });

    it("retries every 60 seconds once the backoff is exhausted", async () => {
      const { api, adapter } = setup();
      await goOffline(adapter, api);
      api.getState.mockRejectedValue(new ApiError(0, "network", "x"));
      const before = api.getState.mock.calls.length;
      await vi.advanceTimersByTimeAsync(5000 + 10000 + 30000 + 60000 + 60000);
      expect(api.getState).toHaveBeenCalledTimes(before + 5);
      adapter.dispose();
    });

    it("retries when the page becomes visible or focused", async () => {
      const { api, adapter } = setup();
      await goOffline(adapter, api);
      const before = api.getState.mock.calls.length;
      window.dispatchEvent(new Event("focus"));
      await vi.advanceTimersByTimeAsync(0);
      expect(api.getState).toHaveBeenCalledTimes(before + 1);
      adapter.dispose();
    });

    it("stops retrying while suspended", async () => {
      const { api, adapter } = setup();
      await goOffline(adapter, api);
      adapter.suspend();
      const before = api.getState.mock.calls.length;
      await vi.advanceTimersByTimeAsync(200000);
      window.dispatchEvent(new Event("focus"));
      await vi.advanceTimersByTimeAsync(0);
      expect(api.getState).toHaveBeenCalledTimes(before);
      adapter.dispose();
    });

    it("clear resets the offline and blocked flags", async () => {
      const { api, adapter } = setup();
      await goOffline(adapter, api);
      adapter.suspend();
      adapter.clear();
      adapter.resume();
      await adapter.loadRemote();
      adapter.storage.setItem("k", persisted({ lastExportAt: "b" }));
      await vi.advanceTimersByTimeAsync(800);
      expect(api.putState).toHaveBeenCalledTimes(2);
      adapter.dispose();
    });

    it("clear lifts a schema mismatch block", async () => {
      const { api, adapter } = setup();
      await adapter.loadRemote();
      api.putState.mockRejectedValueOnce(new ApiError(400, "schema_mismatch", "x"));
      adapter.storage.setItem("k", persisted({ lastExportAt: "a" }));
      await vi.advanceTimersByTimeAsync(800);
      adapter.clear();
      await adapter.loadRemote();
      adapter.storage.setItem("k", persisted({ lastExportAt: "b" }));
      await vi.advanceTimersByTimeAsync(800);
      expect(api.putState).toHaveBeenCalledTimes(2);
      adapter.dispose();
    });
  });
});
