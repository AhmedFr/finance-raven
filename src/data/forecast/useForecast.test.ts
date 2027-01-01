import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeEntry } from "../../domain/testing/fixtures";
import { monthIndex } from "../../domain/dates/dates";
import { useAppStore } from "../../store/appStore";
import { initialState } from "../../store/defaults";
import { useStatementsStore } from "../statements/statementsStore";
import { useForecast } from "./useForecast";

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2027, 2, 15), toFake: ["Date"] });
  useAppStore.setState({ ...initialState("2027-03-15") });
  useStatementsStore.getState().reset();
});

describe("useForecast", () => {
  it("lists only the currencies whose rate still changes a figure", () => {
    useAppStore.setState({
      entries: [
        makeEntry({ date: "2027-04-01", currency: "GBP", status: "prevu" }),
        makeEntry({ date: "2027-04-01", currency: "USD", status: "prevu", eurReceived: 900 }),
        makeEntry({ date: "2027-01-01", currency: "CHF", status: "recu" }),
      ],
    });
    const { result } = renderHook(() => useForecast(monthIndex(2027, 12)));
    expect(result.current.foreignCurrencies).toEqual(["GBP"]);
    expect(result.current.forecastFor(1)).toBe(result.current.forecast);
    const pounds = (factor: number) => result.current.forecastFor(factor).receipts.find((r) => r.currency === "GBP")!.eur;
    expect(pounds(1.05)).toBeCloseTo(pounds(1) * 1.05);
  });
});
