import type { Category, CategoryInput, CategoryScope } from "../../../../domain/budget/budget.types";

export interface CategoryDraft {
  label: string;
  scope: CategoryScope;
  target: string;
}

export interface CategoryFormProps {
  initial: Category | null;
  onSubmit: (input: CategoryInput) => void;
  onCancel: () => void;
}
