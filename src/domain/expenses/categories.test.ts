import { describe, expect, it } from "vitest";
import { categoryLabel } from "./categories";
import { DEFAULT_CATEGORY_ID, EXPENSE_CATEGORIES } from "./expenses.constants";

describe("categoryLabel", () => {
  it("returns the label of a known category", () => {
    expect(categoryLabel("materiel")).toBe("Matériel");
    expect(categoryLabel("logiciels-services")).toBe("Logiciels et services");
  });

  it("falls back to Autre for an unknown id", () => {
    expect(categoryLabel("inconnu")).toBe("Autre");
  });

  it("keeps the order and the default", () => {
    expect(EXPENSE_CATEGORIES.map((c) => c.id)).toEqual([
      "logiciels-services", "materiel", "telephone-internet", "formation", "transport", "maison", "loisirs", "sante", "autre",
    ]);
    expect(DEFAULT_CATEGORY_ID).toBe("autre");
  });
});
