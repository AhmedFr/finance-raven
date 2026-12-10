import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useSubscriptionSheet } from "./useSubscriptionSheet";

describe("useSubscriptionSheet", () => {
  it("opens one sheet at a time", () => {
    const { result } = renderHook(() => useSubscriptionSheet());
    expect(result.current.state).toEqual({ mode: "closed" });
    act(() => result.current.openNew());
    expect(result.current.state).toEqual({ mode: "new" });
    act(() => result.current.openPrice("a"));
    expect(result.current.state).toEqual({ mode: "price", id: "a" });
    act(() => result.current.openCancel("a"));
    expect(result.current.state).toEqual({ mode: "cancel", id: "a" });
    act(() => result.current.openEdit("b"));
    expect(result.current.state).toEqual({ mode: "edit", id: "b" });
    act(() => result.current.close());
    expect(result.current.state).toEqual({ mode: "closed" });
  });

  it("arms a delete then confirms it", () => {
    const { result } = renderHook(() => useSubscriptionSheet());
    const confirm = vi.fn();
    act(() => result.current.requestDelete("a", confirm));
    expect(result.current.confirmingId).toBe("a");
    expect(confirm).not.toHaveBeenCalled();
    act(() => result.current.requestDelete("a", confirm));
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(result.current.confirmingId).toBeNull();
  });

  it("disarms on cancelDelete and re-arms for another id", () => {
    const { result } = renderHook(() => useSubscriptionSheet());
    const confirm = vi.fn();
    act(() => result.current.requestDelete("a", confirm));
    act(() => result.current.requestDelete("b", confirm));
    expect(result.current.confirmingId).toBe("b");
    act(() => result.current.cancelDelete());
    expect(result.current.confirmingId).toBeNull();
    expect(confirm).not.toHaveBeenCalled();
  });
});
