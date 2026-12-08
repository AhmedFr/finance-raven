import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useProjectionForm } from "./useProjectionForm";

const sources = [
  { id: "a", name: "Atelier Lumen", currency: "EUR" as const, zone: "FR" as const },
  { id: "b", name: "Acme Inc.", currency: "USD" as const, zone: "HORS_UE" as const },
];
const submitEvent = { preventDefault: vi.fn() } as never;

const setup = () => {
  const onSubmit = vi.fn();
  const hook = renderHook(() => useProjectionForm({ sources, defaultDate: "2027-01-01", lags: { b: 1 }, onSubmit, onCancel: vi.fn() }));
  return { ...hook, onSubmit };
};

describe("useProjectionForm", () => {
  it("follows the source currency and lag", () => {
    const { result } = setup();
    act(() => result.current.pickSource("b"));
    expect(result.current.draft).toMatchObject({ sourceId: "b", currency: "USD", lag: 1 });
  });
  it("sets an error and does not submit when invalid", () => {
    const { result, onSubmit } = setup();
    act(() => result.current.set("amount", "100"));
    act(() => result.current.set("to", "2026-01-01"));
    act(() => result.current.submit(submitEvent));
    expect(result.current.error).toMatch(/précéder/);
    expect(onSubmit).not.toHaveBeenCalled();
  });
  it("submits valid values and clears the error", () => {
    const { result, onSubmit } = setup();
    act(() => result.current.submit(submitEvent));
    expect(result.current.error).not.toBeNull();
    act(() => result.current.set("amount", "100"));
    act(() => result.current.submit(submitEvent));
    expect(result.current.error).toBeNull();
    expect(onSubmit).toHaveBeenCalledWith({
      sourceId: "a", lag: 0, segment: { from: "2027-01-01", to: null, monthlyAmount: 100, currency: "EUR" },
    });
  });
});
