import type { RateLookup } from "../fx/rates.types";
import type { Category, CategoryRule } from "./budget.types";

export const lookup: RateLookup = (currency) => (currency === "EUR" ? 1 : currency === "USD" ? 0.9 : null);

export const makeCategory = (overrides: Partial<Category> = {}): Category => ({
  id: "courses",
  label: "Courses",
  scope: "perso",
  monthlyTarget: null,
  archived: false,
  ...overrides,
});

let seq = 0;
export const makeRule = (overrides: Partial<CategoryRule> = {}): CategoryRule => {
  seq += 1;
  return {
    id: `r${seq}`,
    match: "CASINO",
    categoryId: "courses",
    accountId: null,
    sign: null,
    priority: 1,
    createdAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
};
