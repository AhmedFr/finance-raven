import { describe, expect, it } from "vitest";
import type { CategoryRule } from "../domain/budget/budget.types";
import { defaultBudgetData, defaultExpenses } from "./defaults";
import { isCategoryUsed, nextPriority, withCategoryMerged, withRuleMoved } from "./budgetOps";

const rule = (id: string, priority: number, over: Partial<CategoryRule> = {}): CategoryRule => ({
  id, match: id.toUpperCase(), categoryId: "courses", accountId: null, sign: null, priority, createdAt: "2026-01-01T00:00:00.000Z", ...over,
});

describe("budgetOps", () => {
  it("computes the next priority", () => {
    expect(nextPriority([])).toBe(1);
    expect(nextPriority([rule("a", 3), rule("b", 1)])).toBe(4);
  });

  it("swaps priorities of neighbours in evaluation order", () => {
    const rules = [rule("a", 1), rule("b", 2), rule("c", 3)];
    expect(withRuleMoved(rules, "c", "up")).toBe(rules);
    expect(withRuleMoved(rules, "a", "down")).toBe(rules);
    const moved = withRuleMoved(rules, "a", "up");
    expect(moved.find((r) => r.id === "a")?.priority).toBe(2);
    expect(moved.find((r) => r.id === "b")?.priority).toBe(1);
  });

  it("breaks a priority tie when moving", () => {
    const rules = [rule("aaa", 1, { match: "AAA" }), rule("b", 1, { match: "B" })];
    const moved = withRuleMoved(rules, "b", "up");
    const order = moved.slice().sort((x, y) => y.priority - x.priority).map((r) => r.id);
    expect(order[0]).toBe("b");
  });

  it("detects used categories", () => {
    const budget = { ...defaultBudgetData(), rules: [rule("a", 1, { categoryId: "sante" })] };
    expect(isCategoryUsed(defaultExpenses(), budget, "sante")).toBe(true);
    expect(isCategoryUsed(defaultExpenses(), budget, "loisirs")).toBe(false);
  });

  it("merges a category everywhere", () => {
    const expenses = {
      purchases: [{ id: "p", date: "2026-01-01", label: "x", amount: 1, currency: "EUR" as const, scope: "pro" as const, categoryId: "sante", notes: "" }],
      subscriptions: [],
    };
    const budget = { ...defaultBudgetData(), rules: [rule("a", 1, { categoryId: "sante" })] };
    const out = withCategoryMerged(expenses, budget, "sante", "autre");
    expect(out.expenses.purchases[0].categoryId).toBe("autre");
    expect(out.budget.rules[0].categoryId).toBe("autre");
    expect(out.budget.categories.some((c) => c.id === "sante")).toBe(false);
  });
});
