import { DEFAULT_CATEGORIES } from "./budget.constants";
import type { BudgetData } from "./budget.types";

export function defaultBudget(): BudgetData {
  return { categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })), rules: [], totalTarget: null, debts: [] };
}
