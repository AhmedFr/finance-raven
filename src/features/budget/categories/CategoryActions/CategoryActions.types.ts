import type { Category, CategoryUsage } from "../../../../domain/budget/budget.types";

export interface CategoryActionsProps {
  category: Category;
  others: Category[];
  usage: CategoryUsage;
  loaded?: boolean;
  error: string | null;
  onToggleArchive: () => void;
  onMerge: (toId: string) => void;
  onDelete: () => void;
}
