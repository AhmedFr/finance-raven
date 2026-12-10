import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "../../store/appStore";
import { initialState } from "../../store/defaults";
import { useRates } from "./useRates";
import { useStatementsStore } from "./statementsStore";

beforeEach(() => {
  useAppStore.setState({ ...initialState("2026-11-01") });
  useStatementsStore.getState().reset();
});

describe("useRates", () => {
  it("falls back to the profile default when there are no ECB rates", () => {
    const { result } = renderHook(() => useRates());
    expect(result.current.ecb).toBeNull();
    const fx = useAppStore.getState().profile.fxToEur;
    expect(result.current.lookup("USD", "2026-11-03")).toBe(fx.USD);
    expect(result.current.lookup("EUR", "2026-11-03")).toBe(1);
  });

  it("uses the ECB rate of the date when available", () => {
    useStatementsStore.setState({ rates: [{ date: "2026-11-03", currency: "USD", perEur: 1.25 }] });
    const { result } = renderHook(() => useRates());
    expect(result.current.ecb?.("USD", "2026-11-03")).toBeCloseTo(0.8);
    expect(result.current.lookup("USD", "2026-11-03")).toBeCloseTo(0.8);
  });
});
