import type { Category } from "../../../../domain/budget/budget.types";

export interface CategoryChipsProps {
  categories: Category[];
  disabled?: boolean;
  onPick: (categoryId: string) => void;
}
