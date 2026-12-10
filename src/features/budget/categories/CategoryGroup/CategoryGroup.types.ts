import type { Category } from "../../../../domain/budget/budget.types";

export interface CategoryGroupProps {
  title: string;
  categories: Category[];
  onOpen: (id: string) => void;
}
