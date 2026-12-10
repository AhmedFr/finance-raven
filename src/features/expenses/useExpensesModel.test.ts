import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeProfile } from "../../domain/testing/fixtures";
import type { ExpensesData } from "../../domain/expenses/expenses.types";
import { useAppStore } from "../../store/appStore";
import { initialState } from "../../store/defaults";
import { useExpensesModel } from "./useExpensesModel";

const expenses: ExpensesData = {
  purchases: [
    { id: "p1", date: "2026-06-10", label: "Casque", amount: 100, currency: "EUR", scope: "pro", categoryId: "materiel", notes: "" },
    { id: "p2", date: "2026-06-12", label: "Livre", amount: 20, currency: "EUR", scope: "perso", categoryId: "loisirs", notes: "" },
  ],
  subscriptions: [
    {
      id: "s1", label: "Stockage", scope: "pro", categoryId: "logiciels-services", endDate: null,
      prices: [
        { id: "a", from: "2026-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: null },
        { id: "b", from: "2026-07-01", amount: 20, currency: "EUR", period: "mensuel", planLabel: "2 To" },
      ],
    },
    {
      id: "s2", label: "Streaming", scope: "perso", categoryId: "loisirs", endDate: null,
      prices: [{ id: "c", from: "2026-01-01", amount: 8, currency: "EUR", period: "mensuel", planLabel: null }],
    },
  ],
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-06-15T10:00:00Z"));
  useAppStore.setState({ ...initialState("2026-06-15"), profile: makeProfile({ creationDate: "2026-01-01" }), expenses });
});
afterEach(() => vi.useRealTimers());

describe("useExpensesModel", () => {
  it("starts on all scopes with grouped purchases and KPIs", () => {
    const { result } = renderHook(() => useExpensesModel());
    expect(result.current.today).toBe("2026-06-15");
    expect(result.current.filter).toBe("tout");
    expect(result.current.subscriptions).toHaveLength(2);
    expect(result.current.purchaseGroups).toHaveLength(1);
    expect(result.current.kpis.spentThisMonth).toBe(100 + 20 + 10 + 8);
    expect(result.current.upcoming).toHaveLength(1);
  });

  it("filters everything by scope", () => {
    const { result } = renderHook(() => useExpensesModel());
    act(() => result.current.setFilter("perso"));
    expect(result.current.filter).toBe("perso");
    expect(result.current.subscriptions.map((s) => s.id)).toEqual(["s2"]);
    expect(result.current.purchaseGroups[0].purchases.map((p) => p.id)).toEqual(["p2"]);
    expect(result.current.upcoming).toEqual([]);
    expect(result.current.kpis.next).toBeNull();
  });

  it("follows store changes", () => {
    const { result } = renderHook(() => useExpensesModel());
    act(() => useAppStore.setState({ expenses: { purchases: [], subscriptions: [] } }));
    expect(result.current.purchaseGroups).toEqual([]);
    expect(result.current.kpis.spentThisMonth).toBe(0);
  });
});
