import { describe, expect, it } from "vitest";
import { importKeeps } from "./importKeeps";

const EMPTY = { accounts: [], statements: [], transactions: [], balances: [], mappings: [] };

describe("importKeeps", () => {
  it("keeps nothing for a current backup", () => {
    expect(importKeeps({ hasBudget: true, hasPatrimoine: true, statements: EMPTY })).toEqual({ budget: false, patrimoine: false });
  });
  it("keeps the local assets when the backup predates assets", () => {
    expect(importKeeps({ hasBudget: true, hasPatrimoine: false, statements: EMPTY })).toEqual({ budget: false, patrimoine: true });
  });
  it("keeps the budget only when the backup has neither budget nor statements", () => {
    expect(importKeeps({ hasBudget: false, hasPatrimoine: false, statements: null })).toEqual({ budget: true, patrimoine: true });
    expect(importKeeps({ hasBudget: false, hasPatrimoine: false, statements: EMPTY })).toEqual({ budget: false, patrimoine: true });
  });
});
