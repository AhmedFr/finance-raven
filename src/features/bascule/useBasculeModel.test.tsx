import { renderHook } from "@testing-library/react";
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
});
