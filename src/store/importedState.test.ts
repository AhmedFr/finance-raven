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
    expect(importedState(data, base, { budget: true, patrimoine: false, guide: false }).budget).toBe(base.budget);
    expect(importedState(data, base).budget).toBe(data.budget);
  });
});

describe("importedState control", () => {
  it("replaces the base control data even when the budget is kept", () => {
    const base = initialState("2026-12-10");
    const data = buildDemoData("2026-12-10");
    expect(importedState(data, base, { budget: true, patrimoine: false, guide: false }).control).toBe(data.control);
  });
});

describe("importedState keeps the local assets", () => {
  it("keeps the base patrimoine when asked and replaces it otherwise", () => {
    const base = { ...initialState("2026-12-10"), patrimoine: { assets: [{ id: "a1", label: "Voiture", kind: "vehicule" as const, valueHistory: [] }] } };
    const data = buildDemoData("2026-12-10");
    expect(importedState(data, base, { budget: false, patrimoine: true, guide: false }).patrimoine).toBe(base.patrimoine);
    expect(importedState(data, base).patrimoine).toBe(data.patrimoine);
  });
});

describe("importedState guide", () => {
  it("keeps the base guide when asked and replaces it otherwise", () => {
    const base = { ...initialState("2026-12-10"), guide: { skippedSteps: ["budget" as const], checklistHidden: true, tour: "done" as const, hiddenIntros: ["accueil"] } };
    const data = buildDemoData("2026-12-10");
    expect(importedState(data, base, { budget: false, patrimoine: false, guide: true }).guide).toBe(base.guide);
    expect(importedState(data, base).guide).toBe(data.guide);
  });
});
