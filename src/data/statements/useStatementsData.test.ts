import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { instanceStatusStore } from "../../instance/status/instanceStatus.store";
import { useStatementsData } from "./useStatementsData";
import { useStatementsStore } from "./statementsStore";

const ensureLoaded = vi.fn();

beforeEach(() => {
  ensureLoaded.mockReset();
  ensureLoaded.mockResolvedValue(undefined);
  instanceStatusStore.setState({ mode: "local", user: null });
  useStatementsStore.setState({ ensureLoaded });
});

describe("useStatementsData", () => {
  it("loads on mount and again when the mode or the user changes", async () => {
    const { result } = renderHook(() => useStatementsData());
    await waitFor(() => expect(ensureLoaded).toHaveBeenCalledTimes(1));
    expect(result.current.status).toBe("idle");
    act(() => instanceStatusStore.setState({ mode: "instance", user: { email: "a@b.test" } }));
    await waitFor(() => expect(ensureLoaded).toHaveBeenCalledTimes(2));
    act(() => instanceStatusStore.setState({ mode: "local", user: null }));
  });
});

describe("useStatementsData context guard", () => {
  it("returns the empty state when the loaded data belongs to another context", () => {
    useStatementsStore.setState({ loadedFor: "instance:a@b.test", status: "ready", accounts: [{ id: "x" } as never] });
    const { result } = renderHook(() => useStatementsData());
    expect(result.current.accounts).toEqual([]);
    expect(result.current.loadedFor).toBeNull();
    useStatementsStore.getState().reset();
  });
});
