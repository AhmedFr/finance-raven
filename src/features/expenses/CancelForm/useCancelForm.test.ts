import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Subscription } from "../../../domain/expenses/expenses.types";
import { lastDayOfCurrentMonth, useCancelForm } from "./useCancelForm";

const sub = (endDate: string | null): Subscription => ({
  id: "s", label: "S", scope: "pro", categoryId: "autre", endDate,
  prices: [{ id: "p", from: "2026-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: null }],
});
const ev = { preventDefault: () => undefined } as never;

describe("lastDayOfCurrentMonth", () => {
  it("handles month lengths and leap years", () => {
    expect(lastDayOfCurrentMonth("2026-10-09")).toBe("2026-10-31");
    expect(lastDayOfCurrentMonth("2026-02-01")).toBe("2026-02-28");
    expect(lastDayOfCurrentMonth("2028-02-10")).toBe("2028-02-29");
  });
});

describe("useCancelForm", () => {
  it("defaults to the last day of the current month", () => {
    const { result } = renderHook(() => useCancelForm({ subscription: sub(null), today: "2026-10-09", onSubmit: vi.fn() }));
    expect(result.current.date).toBe("2026-10-31");
  });
  it("starts from the existing end date", () => {
    const { result } = renderHook(() => useCancelForm({ subscription: sub("2026-12-31"), today: "2026-10-09", onSubmit: vi.fn() }));
    expect(result.current.date).toBe("2026-12-31");
  });
  it("submits the chosen date", () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() => useCancelForm({ subscription: sub(null), today: "2026-10-09", onSubmit }));
    act(() => result.current.setDate("2026-11-15"));
    act(() => result.current.submit(ev));
    expect(onSubmit).toHaveBeenCalledWith("2026-11-15");
  });
  it("rejects a cleared date", () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() => useCancelForm({ subscription: sub(null), today: "2026-10-09", onSubmit }));
    act(() => result.current.setDate(""));
    act(() => result.current.submit(ev));
    expect(result.current.error).toBe("Indique le dernier jour.");
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
