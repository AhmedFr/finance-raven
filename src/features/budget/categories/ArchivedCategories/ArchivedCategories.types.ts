import type { Category } from "../../../../domain/budget/budget.types";

export interface ArchivedCategoriesProps {
  categories: Category[];
  onOpen: (id: string) => void;
}
