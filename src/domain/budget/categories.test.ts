import { describe, expect, it } from "vitest";
import { makePurchase, makeSub } from "../expenses/expenses.fixtures";
import { makeTransaction } from "../statements/statements.fixtures";
import { DEFAULT_CATEGORIES, DEFAULT_CATEGORY_ID } from "./budget.constants";
import { makeCategory, makeRule } from "./budget.fixtures";
import { activeCategories, categoryLabel, categoryUsage, categoryUseCounts } from "./categories";
import { defaultBudget } from "./defaultBudget";

describe("defaults", () => {
  it("keeps the 9 legacy ids and labels", () => {
    const legacy = ["logiciels-services", "materiel", "telephone-internet", "formation", "transport", "maison", "loisirs", "sante", "autre"];
    expect(DEFAULT_CATEGORIES.slice(0, 9).map((c) => c.id)).toEqual(legacy);
    expect(DEFAULT_CATEGORIES.find((c) => c.id === "materiel")?.label).toBe("Matériel");
    expect(DEFAULT_CATEGORIES.map((c) => c.id)).toEqual(expect.arrayContaining(["courses", "restaurants", "frais-bancaires"]));
    expect(DEFAULT_CATEGORY_ID).toBe("autre");
  });

  it("defaultBudget returns fresh copies", () => {
    const a = defaultBudget();
    a.categories[0].label = "X";
    a.categories.pop();
    expect(defaultBudget().categories[0].label).toBe("Logiciels et services");
    expect(defaultBudget()).toMatchObject({ rules: [], totalTarget: null, debts: [] });
    expect(defaultBudget().categories).toHaveLength(12);
  });
});

describe("categoryLabel and activeCategories", () => {
  const cats = [makeCategory({ id: "b", label: "Zèbre" }), makeCategory({ id: "a", label: "Éclair" }), makeCategory({ id: "c", label: "Old", archived: true }), makeCategory({ id: "p", label: "Pro", scope: "pro" })];

  it("falls back to Sans catégorie", () => {
    expect(categoryLabel(cats, "a")).toBe("Éclair");
    expect(categoryLabel(cats, "zzz")).toBe("Sans catégorie");
    expect(categoryLabel(cats, null)).toBe("Sans catégorie");
  });

  it("lists non archived categories sorted in French, filtered by scope", () => {
    expect(activeCategories(cats).map((c) => c.id)).toEqual(["a", "p", "b"]);
    expect(activeCategories(cats, "pro").map((c) => c.id)).toEqual(["p"]);
    expect(activeCategories(cats, "perso").map((c) => c.id)).toEqual(["a", "b"]);
  });
});

describe("categoryUsage and categoryUseCounts", () => {
  it("counts every kind of use", () => {
    const usage = categoryUsage("materiel", {
      expenses: { purchases: [makePurchase(), makePurchase({ categoryId: "x" })], subscriptions: [makeSub({ categoryId: "materiel" })] },
      rules: [makeRule({ categoryId: "materiel" }), makeRule({ categoryId: "y" })],
      transactions: [makeTransaction({ categoryId: "materiel" }), makeTransaction()],
    });
    expect(usage).toEqual({ purchases: 1, subscriptions: 1, rules: 1, transactions: 1 });
  });

  it("counts transactions per category", () => {
    const counts = categoryUseCounts([makeTransaction({ categoryId: "a" }), makeTransaction({ categoryId: "a" }), makeTransaction({ categoryId: "b" }), makeTransaction()]);
    expect(counts).toEqual({ a: 2, b: 1 });
  });
});
