import { DEFAULT_CATEGORY_ID, EXPENSE_CATEGORIES } from "./expenses.constants";

const labelOf = (id: string) => EXPENSE_CATEGORIES.find((c) => c.id === id)?.label;

export const categoryLabel = (id: string): string => labelOf(id) ?? labelOf(DEFAULT_CATEGORY_ID) ?? "Autre";
