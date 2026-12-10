import type { Category } from "../../../../domain/budget/budget.types";

export interface CategoryRowProps {
  category: Category;
  onOpen: () => void;
}
