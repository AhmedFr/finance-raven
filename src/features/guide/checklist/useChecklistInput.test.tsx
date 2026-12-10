import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getNotificationSettings = vi.fn();
vi.mock("../../notifications/client", () => ({ notificationsApi: { getNotificationSettings: () => getNotificationSettings() } }));
import { instanceStatusStore } from "../../../instance/status/instanceStatus.store";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { seedStatements } from "../../donnees/testing/seedStatements";
import { useChecklistInput } from "./useChecklistInput";

const prefs = (push: boolean, email: boolean) => ({ prefs: { channels: { push, email } } });

beforeEach(() => {
  getNotificationSettings.mockReset();
  useAppStore.setState(initialState("2026-10-09"));
  instanceStatusStore.setState({ mode: "local", user: null });
  seedStatements();
});

describe("useChecklistInput", () => {
  it("reads the store and never fetches in local mode", () => {
    const { result } = renderHook(() => useChecklistInput());
    expect(result.current.mode).toBe("local");
    expect(result.current.entriesCount).toBe(0);
    expect(result.current.notificationsEnabled).toBeNull();
    expect(getNotificationSettings).not.toHaveBeenCalled();
  });

  it("reports notifications enabled when a channel is on", async () => {
    instanceStatusStore.setState({ mode: "instance", user: { email: "a@b.test" } });
    seedStatements({ loadedFor: "instance:a@b.test" });
    getNotificationSettings.mockResolvedValue(prefs(false, true));
    const { result } = renderHook(() => useChecklistInput());
    await waitFor(() => expect(result.current.notificationsEnabled).toBe(true));
    expect(result.current.mode).toBe("instance");
    expect(getNotificationSettings).toHaveBeenCalledTimes(1);
  });

  it("reports notifications disabled when both channels are off", async () => {
    instanceStatusStore.setState({ mode: "instance", user: { email: "a@b.test" } });
    getNotificationSettings.mockResolvedValue(prefs(false, false));
    const { result } = renderHook(() => useChecklistInput());
    await waitFor(() => expect(result.current.notificationsEnabled).toBe(false));
  });

  it("keeps null when the fetch fails", async () => {
    instanceStatusStore.setState({ mode: "instance", user: { email: "a@b.test" } });
    getNotificationSettings.mockRejectedValue(new Error("down"));
    const { result } = renderHook(() => useChecklistInput());
    await waitFor(() => expect(getNotificationSettings).toHaveBeenCalled());
    expect(result.current.notificationsEnabled).toBeNull();
  });
});
