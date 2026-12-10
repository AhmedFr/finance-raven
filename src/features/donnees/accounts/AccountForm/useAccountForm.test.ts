import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useAccountForm } from "./useAccountForm";

describe("useAccountForm", () => {
  it("reports an error then submits a valid account with a stable id", () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() => useAccountForm({ initial: null, onSubmit }));
    act(() => result.current.submit({ preventDefault: () => {} } as never));
    expect(result.current.error).toBe("Indique la banque.");
    expect(onSubmit).not.toHaveBeenCalled();
    act(() => { result.current.set("bank", "Wise"); result.current.set("label", "Wise EUR"); });
    act(() => result.current.submit({ preventDefault: () => {} } as never));
    act(() => result.current.submit({ preventDefault: () => {} } as never));
    expect(onSubmit).toHaveBeenCalledTimes(2);
    expect(onSubmit.mock.calls[0][0].id).toBe(onSubmit.mock.calls[1][0].id);
    expect(result.current.error).toBeNull();
  });
});
