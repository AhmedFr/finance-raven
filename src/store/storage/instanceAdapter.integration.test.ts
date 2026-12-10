import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createStatusStore } from "../../instance/status/instanceStatus.store";
import { fakeAdapterApi, memoryCache } from "../../instance/testing/instanceFixtures";
import { appStoreBinding } from "../../instance/session/appStoreBinding";
import { STORAGE_KEY } from "../appStore.constants";
import { useAppStore } from "../appStore";
import { createInstanceAdapter } from "./createInstanceAdapter";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("instance adapter with the real store", () => {
  it("turns a store action into a PUT and never writes the local key", async () => {
    const api = fakeAdapterApi();
    const status = createStatusStore();
    const adapter = createInstanceAdapter({
      api,
      cache: memoryCache(),
      debounceMs: 800,
      onStatus: (p) => status.setState(p),
      onRemoteDocument: () => void appStoreBinding.rehydrate(),
    });
    adapter.suspend();
    appStoreBinding.setStorage(adapter.storage);
    appStoreBinding.reset();
    adapter.resume();
    await adapter.loadRemote();
    await appStoreBinding.rehydrate();

    useAppStore.getState().markExported("2026-10-09T10:00:00.000Z");
    await vi.advanceTimersByTimeAsync(800);

    expect(api.putState).toHaveBeenCalledTimes(1);
    expect(api.putState.mock.calls[0][0]).toMatchObject({ baseRevision: 1, data: { lastExportAt: "2026-10-09T10:00:00.000Z" } });
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    adapter.dispose();
  });
});
