import { describe, expect, it } from "vitest";
import { buildDemoData } from "./demo";
import { initialState } from "./defaults";
import { importedState } from "./importedState";

describe("importedState", () => {
  it("replaces the data, marks the profile onboarded and keeps the last export date", () => {
    const base = { ...initialState("2026-12-10"), ui: { year: 2025 }, lastExportAt: "2026-12-01T10:00:00.000Z" };
    const data = buildDemoData("2026-12-10");
    const state = importedState(data, base);
    expect(state.onboarded).toBe(true);
    expect(state.entries).toBe(data.entries);
    expect(state.expenses).toBe(data.expenses);
    expect(state.caisses).toBe(data.caisses);
    expect(state.patrimoine).toBe(data.patrimoine);
    expect(state.budget).toBe(data.budget);
    expect(state.control).toBe(data.control);
    expect(state.ui).toEqual({ year: null });
    expect(state.lastExportAt).toBe("2026-12-01T10:00:00.000Z");
  });
});

describe("importedState keepBudget", () => {
  it("keeps the base budget when asked", () => {
    const base = { ...initialState("2026-12-10"), budget: { ...initialState("2026-12-10").budget, totalTarget: 500 } };
    const data = buildDemoData("2026-12-10");
    expect(importedState(data, base, true).budget).toBe(base.budget);
    expect(importedState(data, base).budget).toBe(data.budget);
  });
});

describe("importedState control", () => {
  it("replaces the base control data even when the budget is kept", () => {
    const base = initialState("2026-12-10");
    const data = buildDemoData("2026-12-10");
    expect(importedState(data, base, true).control).toBe(data.control);
  });
});
