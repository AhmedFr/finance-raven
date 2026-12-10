import { useMemo } from "react";
import { activeCategories } from "../../domain/budget";
import type { Category } from "../../domain/budget/budget.types";
import { useAppStore } from "../../store/appStore";

export function useCategoryOptions(currentId: string): Category[] {
  const categories = useAppStore((s) => s.budget.categories);
  return useMemo(() => {
    const active = activeCategories(categories);
    const current = categories.find((c) => c.id === currentId);
    return current && current.archived ? [...active, current] : active;
  }, [categories, currentId]);
}
