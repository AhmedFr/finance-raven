import type { Category } from "../../../../domain/budget/budget.types";

export interface CategorySectionProps {
  categories: Category[];
  categoryId: string | null;
  ruled: boolean;
  suggestedMatch: string;
  busy?: boolean;
  onChange: (categoryId: string | null) => void;
  onCreateRule: (match: string) => void;
}
