import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { todayIso, yearOf } from "../../domain/dates/dates";
import { useAppStore } from "../../store/appStore";
import { initialState } from "../../store/defaults";
import { useBasculeModel } from "./useBasculeModel";

beforeEach(() => {
  useAppStore.setState(initialState(todayIso()));
  useAppStore.getState().loadDemo(todayIso());
});

describe("useBasculeModel", () => {
  it("covers five civil years from the creation year", () => {
    const { result } = renderHook(() => useBasculeModel());
    const first = yearOf(result.current.profile.creationDate);
    expect(result.current.years).toEqual([first, first + 1, first + 2, first + 3, first + 4]);
    expect(result.current.calendar.years.map((y) => y.year)).toEqual(result.current.years);
  });
  it("projects receipts for the demo projections", () => {
    const { result } = renderHook(() => useBasculeModel());
    expect(result.current.receipts.length).toBeGreaterThan(0);
    expect(result.current.bascule.projections.length).toBeGreaterThan(0);
  });
  it("moves only the money still to come between exchange rate cases", () => {
    const { result } = renderHook(() => useBasculeModel());
    const total = (key: "caReal" | "caProjected", id: string) =>
      result.current.cases.find((c) => c.id === id)?.calendar.years.reduce((sum, y) => sum + y[key], 0) ?? 0;
    expect(total("caReal", "low")).toBeGreaterThan(0);
    expect(total("caReal", "low")).toBe(total("caReal", "high"));
    expect(total("caProjected", "low")).toBeLessThan(total("caProjected", "mid"));
    expect(total("caProjected", "mid")).toBeLessThan(total("caProjected", "high"));
    expect(result.current.foreignCurrencies).toEqual(["USD"]);
  });
  it("counts an unpaid invoice of last year in the year it can still be cashed", () => {
    const today = todayIso();
    const last = yearOf(today) - 1;
    const before = renderHook(() => useBasculeModel()).result.current.calendar.years;
    const entry = { sourceId: "demo-studio", label: "", amount: 1000, currency: "EUR" as const, eurReceived: null, zone: "FR" as const };
    act(() => void useAppStore.getState().addEntry({ ...entry, date: `${last}-12-20`, status: "prevu" }));
    const after = renderHook(() => useBasculeModel()).result.current.calendar.years;
    const planned = (years: typeof before, year: number) => years.find((y) => y.year === year)?.caPlanned ?? 0;
    expect(planned(after, last)).toBe(planned(before, last));
    expect(planned(after, last + 1) - planned(before, last + 1)).toBeCloseTo(1000);
  });
});
