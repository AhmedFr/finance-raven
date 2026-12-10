import { describe, expect, it, vi } from "vitest";
import { createInstanceAdapter } from "../../store/storage/createInstanceAdapter";
import { ApiError } from "../api/apiError";
import { INSTANCE_CACHE_KEY } from "../instance.constants";
import { createStatusStore } from "../status/instanceStatus.store";
import { fakeAdapterApi, instanceInfo, memoryCache, persisted, stateDoc } from "../testing/instanceFixtures";
import { createSession } from "./createSession";

function setup() {
  const adapterApi = fakeAdapterApi();
  const cache = memoryCache();
  const status = createStatusStore();
  const binding = { setStorage: vi.fn(), rehydrate: vi.fn(async () => undefined), reset: vi.fn() };
  const adapter = createInstanceAdapter({
    api: adapterApi,
    cache,
    debounceMs: 800,
    onStatus: (p) => status.setState(p),
    onRemoteDocument: () => void binding.rehydrate(),
  });
  const api = {
    ...adapterApi,
    setup: vi.fn(async () => ({ user: { email: "owner@example.test" } })),
    login: vi.fn(async () => ({ user: { email: "owner@example.test" } })),
    logout: vi.fn(async () => undefined),
    importState: vi.fn(async () => stateDoc(5, { lastExportAt: "imported" })),
    listPasskeys: vi.fn(),
    registerPasskey: vi.fn(),
    loginWithPasskey: vi.fn(),
    deletePasskey: vi.fn(),
  };
  const probe = vi.fn(async () => instanceInfo({ passkeyAvailable: true }));
  const session = createSession({ api: api as never, adapter, binding, status, probe });
  return { api, adapterApi, cache, status, binding, adapter, session, probe };
}

describe("instance session", () => {
  it("goes to setup when setup is required", async () => {
    const { session, status, binding } = setup();
    await session.startInstance(instanceInfo({ setupRequired: true }));
    expect(status.getState()).toMatchObject({ mode: "instance", phase: "setup" });
    expect(binding.setStorage).toHaveBeenCalledTimes(1);
    expect(binding.reset).toHaveBeenCalledTimes(1);
  });

  it("creates the owner then loads on finishSetup", async () => {
    const { session, status, api } = setup();
    await session.startInstance(instanceInfo({ setupRequired: true }));
    await session.submitSetup({ email: "owner@example.test", password: "correct-horse-battery" });
    expect(api.setup).toHaveBeenCalled();
    expect(status.getState()).toMatchObject({ phase: "setup", user: { email: "owner@example.test" } });
    await session.finishSetup();
    expect(status.getState().phase).toBe("ready");
  });

  it("loads the state and becomes ready when a user is present", async () => {
    const { session, status, binding, adapterApi } = setup();
    await session.startInstance(instanceInfo({ user: { email: "owner@example.test" } }));
    expect(adapterApi.getState).toHaveBeenCalled();
    expect(binding.rehydrate).toHaveBeenCalled();
    expect(status.getState()).toMatchObject({ phase: "ready", user: { email: "owner@example.test" } });
  });

  it("shows the login phase when there is no session", async () => {
    const { session, status } = setup();
    await session.startInstance(instanceInfo());
    expect(status.getState().phase).toBe("login");
  });

  it("logs in then loads", async () => {
    const { session, status, api } = setup();
    await session.startInstance(instanceInfo());
    await session.submitLogin({ email: "owner@example.test", password: "x" });
    expect(api.login).toHaveBeenCalled();
    expect(status.getState().phase).toBe("ready");
  });

  it("keeps the login phase and rethrows on a bad login", async () => {
    const { session, status, api } = setup();
    api.login.mockRejectedValueOnce(new ApiError(401, "invalid_credentials", "x"));
    await session.startInstance(instanceInfo());
    await expect(session.submitLogin({ email: "a@example.test", password: "x" })).rejects.toMatchObject({ code: "invalid_credentials" });
    expect(status.getState().phase).toBe("login");
  });

  it("boots offline from the cache when the server is unreachable", async () => {
    const { session, status, cache } = setup();
    cache.map.set(INSTANCE_CACHE_KEY, JSON.stringify({ revision: 3, schemaVersion: 3, state: JSON.parse(persisted()).state, savedAt: "x" }));
    await session.startInstance(null);
    expect(status.getState()).toMatchObject({ phase: "ready", sync: "offline", info: null });
  });

  it("shows login when unreachable without a cache", async () => {
    const { session, status } = setup();
    await session.startInstance(null);
    expect(status.getState().phase).toBe("login");
  });

  it("logs out: clears the cache, resets the store and never PUTs", async () => {
    vi.useFakeTimers();
    const { session, status, cache, adapterApi, binding, adapter } = setup();
    await session.startInstance(instanceInfo({ user: { email: "owner@example.test" } }));
    expect(cache.map.has(INSTANCE_CACHE_KEY)).toBe(true);
    adapter.storage.setItem("k", persisted({ lastExportAt: "unsaved" }));
    binding.reset.mockImplementation(() => adapter.storage.setItem("k", persisted({ lastExportAt: "reset" })));
    await session.logout();
    await vi.advanceTimersByTimeAsync(3000);
    expect(cache.map.has(INSTANCE_CACHE_KEY)).toBe(false);
    expect(adapterApi.putState).not.toHaveBeenCalled();
    expect(status.getState()).toMatchObject({ phase: "login", user: null, info: { passkeyAvailable: true } });
    vi.useRealTimers();
  });

  it("marks a passkey as available once one is registered", async () => {
    const { session, status, api } = setup();
    await session.startInstance(instanceInfo({ user: { email: "owner@example.test" }, passkeyAvailable: false }));
    await session.registerPasskey();
    expect(api.registerPasskey).toHaveBeenCalled();
    expect(status.getState().info?.passkeyAvailable).toBe(true);
  });

  it("applies the imported document and raises the imported notice", async () => {
    const { session, status, cache, binding } = setup();
    await session.startInstance(instanceInfo({ user: { email: "owner@example.test" } }));
    binding.rehydrate.mockClear();
    await session.importBackupToInstance("{}");
    expect(JSON.parse(cache.map.get(INSTANCE_CACHE_KEY) ?? "{}")).toMatchObject({ revision: 5, state: { lastExportAt: "imported" } });
    expect(binding.rehydrate).toHaveBeenCalled();
    expect(status.getState().notice).toEqual({ kind: "imported", message: "Sauvegarde importée sur ton instance." });
    session.dismissNotice();
    expect(status.getState().notice).toBeNull();
  });

  it("shows the login phase before the probe answers on logout", async () => {
    const { session, status, probe } = setup();
    await session.startInstance(instanceInfo({ user: { email: "owner@example.test" } }));
    let release: (info: ReturnType<typeof instanceInfo>) => void = () => undefined;
    probe.mockImplementationOnce(() => new Promise((resolve) => { release = resolve; }));
    const pending = session.logout();
    await Promise.resolve();
    await Promise.resolve();
    expect(status.getState()).toMatchObject({ phase: "login", user: null });
    release(instanceInfo({ passkeyAvailable: true }));
    await pending;
    expect(status.getState().info?.passkeyAvailable).toBe(true);
  });

  it("keeps the session and the cache when logout fails on the network", async () => {
    vi.useFakeTimers();
    const { session, status, cache, api, binding, adapterApi, adapter } = setup();
    await session.startInstance(instanceInfo({ user: { email: "owner@example.test" } }));
    binding.reset.mockClear();
    api.logout.mockRejectedValueOnce(new ApiError(0, "network", "x"));
    await expect(session.logout()).rejects.toMatchObject({ code: "network" });
    expect(status.getState()).toMatchObject({ phase: "ready", user: { email: "owner@example.test" } });
    expect(cache.map.has(INSTANCE_CACHE_KEY)).toBe(true);
    expect(binding.reset).not.toHaveBeenCalled();
    adapter.storage.setItem("k", persisted({ lastExportAt: "after" }));
    await vi.advanceTimersByTimeAsync(800);
    expect(adapterApi.putState).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it("logs out cleanly while a PUT is in flight", async () => {
    vi.useFakeTimers();
    const { session, status, cache, adapterApi, adapter } = setup();
    await session.startInstance(instanceInfo({ user: { email: "owner@example.test" } }));
    let release: () => void = () => undefined;
    adapterApi.putState.mockImplementationOnce(async () => {
      await new Promise<void>((resolve) => { release = resolve; });
      return { kind: "ok", revision: 2, updatedAt: "x" };
    });
    adapter.storage.setItem("k", persisted({ lastExportAt: "a" }));
    await vi.advanceTimersByTimeAsync(800);
    await session.logout();
    release();
    await vi.advanceTimersByTimeAsync(3000);
    expect(cache.map.has(INSTANCE_CACHE_KEY)).toBe(false);
    expect(adapterApi.putState).toHaveBeenCalledTimes(1);
    expect(status.getState().phase).toBe("login");
    vi.useRealTimers();
  });

  it("suspends the adapter during an import so no PUT or conflict is raised", async () => {
    vi.useFakeTimers();
    const { session, status, adapterApi, adapter, api } = setup();
    await session.startInstance(instanceInfo({ user: { email: "owner@example.test" } }));
    adapter.storage.setItem("k", persisted({ lastExportAt: "unsaved" }));
    let release: () => void = () => undefined;
    api.importState.mockImplementationOnce(async () => {
      await new Promise<void>((resolve) => { release = resolve; });
      return stateDoc(5, { lastExportAt: "imported" });
    });
    const pending = session.importBackupToInstance("{}");
    await vi.advanceTimersByTimeAsync(2000);
    expect(adapterApi.putState).not.toHaveBeenCalled();
    release();
    await pending;
    adapter.storage.setItem("k", persisted({ lastExportAt: "next" }));
    await vi.advanceTimersByTimeAsync(800);
    expect(adapterApi.putState).toHaveBeenCalledTimes(1);
    expect(adapterApi.putState.mock.calls[0][0].baseRevision).toBe(5);
    expect(status.getState().notice?.kind).toBe("imported");
    vi.useRealTimers();
  });

  it("resumes the adapter when the import fails", async () => {
    vi.useFakeTimers();
    const { session, adapterApi, adapter, api } = setup();
    await session.startInstance(instanceInfo({ user: { email: "owner@example.test" } }));
    api.importState.mockRejectedValueOnce(new ApiError(0, "network", "x"));
    await expect(session.importBackupToInstance("{}")).rejects.toMatchObject({ code: "network" });
    adapter.storage.setItem("k", persisted({ lastExportAt: "after" }));
    await vi.advanceTimersByTimeAsync(800);
    expect(adapterApi.putState).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});
