import type { AutoShare, BudgetLine, BudgetMonth, Category } from "../../../domain/budget/budget.types";

export function makeBudgetMonth(patch: Partial<BudgetMonth> = {}): BudgetMonth {
  return {
    month: "2026-12", lines: [], total: 0, totalTarget: null, totalAvg3: null, totalAvg12: null,
    uncategorized: [], uncategorizedOutflow: 0, unconverted: 0, ...patch,
  };
}

export function makeLine(patch: Partial<BudgetLine> = {}): BudgetLine {
  return {
    categoryId: "courses", label: "Courses", scope: "perso", archived: false, actual: 60.8, target: 300,
    avg3: null, avg12: null, count: 2, ...patch,
  };
}

export function makeAutoShare(patch: Partial<AutoShare> = {}): AutoShare {
  return { month: "2026-12", total: 4, auto: 2, manual: 1, uncategorized: 1, share: 0.5, ...patch };
}

export const CATEGORIES: Category[] = [
  { id: "courses", label: "Courses", scope: "perso", monthlyTarget: 300, archived: false },
  { id: "restaurants", label: "Restaurants", scope: "perso", monthlyTarget: null, archived: false },
  { id: "loisirs", label: "Loisirs", scope: "perso", monthlyTarget: null, archived: false },
];
