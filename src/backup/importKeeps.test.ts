import { describe, expect, it } from "vitest";
import { importKeeps } from "./importKeeps";

const EMPTY = { accounts: [], statements: [], transactions: [], balances: [], mappings: [] };

describe("importKeeps", () => {
  it("keeps nothing for a current backup", () => {
    expect(importKeeps({ hasBudget: true, hasPatrimoine: true, hasGuide: true, statements: EMPTY })).toEqual({ budget: false, patrimoine: false, guide: false });
  });
  it("keeps the local assets when the backup predates assets", () => {
    expect(importKeeps({ hasBudget: true, hasPatrimoine: false, hasGuide: false, statements: EMPTY })).toEqual({ budget: false, patrimoine: true, guide: true });
  });
  it("keeps the device guide only when the backup has none", () => {
    expect(importKeeps({ hasBudget: true, hasPatrimoine: true, hasGuide: false, statements: EMPTY }).guide).toBe(true);
    expect(importKeeps({ hasBudget: true, hasPatrimoine: true, hasGuide: true, statements: EMPTY }).guide).toBe(false);
  });
  it("keeps the budget only when the backup has neither budget nor statements", () => {
    expect(importKeeps({ hasBudget: false, hasPatrimoine: false, hasGuide: false, statements: null })).toEqual({ budget: true, patrimoine: true, guide: true });
    expect(importKeeps({ hasBudget: false, hasPatrimoine: false, hasGuide: false, statements: EMPTY })).toEqual({ budget: false, patrimoine: true, guide: true });
  });
});
