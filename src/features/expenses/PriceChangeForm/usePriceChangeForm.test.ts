import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Subscription, SubscriptionPrice } from "../../../domain/expenses/expenses.types";
import { AFTER_END_ERROR } from "./PriceChangeForm.constants";
import { currentPriceOf, firstDayOfNextMonth, initialDraft, usePriceChangeForm } from "./usePriceChangeForm";

const usd: SubscriptionPrice = { id: "p1", from: "2026-01-01", amount: 10, currency: "USD", period: "annuel", planLabel: null };
const ev = { preventDefault: () => undefined } as never;

describe("firstDayOfNextMonth", () => {
  it("returns the first day of the following month", () => {
    expect(firstDayOfNextMonth("2026-10-09")).toBe("2026-11-01");
    expect(firstDayOfNextMonth("2026-12-31")).toBe("2027-01-01");
    expect(firstDayOfNextMonth("2026-01-31")).toBe("2026-02-01");
  });
});

describe("currentPriceOf", () => {
  const sub = (prices: SubscriptionPrice[], endDate: string | null = null): Subscription => ({ id: "s", label: "S", scope: "pro", categoryId: "autre", prices, endDate });
  const later = { ...usd, id: "p2", from: "2026-11-01", amount: 20 };
  it("returns the price active today", () => {
    expect(currentPriceOf(sub([usd, later]), "2026-10-09").id).toBe("p1");
    expect(currentPriceOf(sub([usd, later]), "2026-11-02").id).toBe("p2");
  });
  it("falls back to the last started price when ended", () => {
    expect(currentPriceOf(sub([usd, later], "2026-11-30"), "2026-12-15").id).toBe("p2");
  });
  it("falls back to the first price when none has started", () => {
    expect(currentPriceOf(sub([later]), "2026-10-09").id).toBe("p2");
  });
});

describe("initialDraft", () => {
  it("defaults to the current currency and period and the next month", () => {
    expect(initialDraft(usd, "2026-10-09")).toEqual({ planLabel: "", amount: "", currency: "USD", period: "annuel", from: "2026-11-01" });
  });
});

describe("usePriceChangeForm", () => {
  it("rejects an empty amount", () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() => usePriceChangeForm({ current: usd, today: "2026-10-09", endDate: null, onSubmit }));
    act(() => result.current.submit(ev));
    expect(result.current.error).toBe("Indique un montant valide.");
    expect(onSubmit).not.toHaveBeenCalled();
  });
  it("rejects a cleared date", () => {
    const { result } = renderHook(() => usePriceChangeForm({ current: usd, today: "2026-10-09", endDate: null, onSubmit: vi.fn() }));
    act(() => { result.current.set("amount", "5"); result.current.set("from", ""); });
    act(() => result.current.submit(ev));
    expect(result.current.error).toBe("Indique la date d'effet.");
  });
  it("submits the new price", () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() => usePriceChangeForm({ current: usd, today: "2026-10-09", endDate: null, onSubmit }));
    act(() => { result.current.set("amount", "20"); result.current.set("planLabel", "2 To"); });
    act(() => result.current.submit(ev));
    expect(onSubmit).toHaveBeenCalledWith({ from: "2026-11-01", amount: 20, currency: "USD", period: "annuel", planLabel: "2 To" });
  });
});

describe("usePriceChangeForm end date", () => {
  it("flags a date after the end date and refuses to submit", () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() => usePriceChangeForm({ current: usd, today: "2026-10-09", endDate: "2026-10-31", onSubmit }));
    expect(result.current.afterEnd).toBe(true);
    act(() => result.current.set("amount", "20"));
    act(() => result.current.submit(ev));
    expect(result.current.error).toBe(AFTER_END_ERROR);
    expect(onSubmit).not.toHaveBeenCalled();
  });
  it("clears the error when the date is edited back to a valid value", () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() => usePriceChangeForm({ current: usd, today: "2026-10-09", endDate: "2026-10-31", onSubmit }));
    act(() => result.current.set("amount", "20"));
    act(() => result.current.submit(ev));
    expect(result.current.error).toBe(AFTER_END_ERROR);
    act(() => result.current.set("from", "2026-10-20"));
    expect(result.current.error).toBeNull();
    act(() => result.current.submit(ev));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ from: "2026-10-20", amount: 20 }));
  });
  it("allows the end date itself", () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() => usePriceChangeForm({ current: usd, today: "2026-10-09", endDate: "2026-11-01", onSubmit }));
    expect(result.current.afterEnd).toBe(false);
    act(() => result.current.set("amount", "20"));
    act(() => result.current.submit(ev));
    expect(onSubmit).toHaveBeenCalled();
  });
  it("never flags without an end date", () => {
    const { result } = renderHook(() => usePriceChangeForm({ current: usd, today: "2026-10-09", endDate: null, onSubmit: vi.fn() }));
    expect(result.current.afterEnd).toBe(false);
  });
});
