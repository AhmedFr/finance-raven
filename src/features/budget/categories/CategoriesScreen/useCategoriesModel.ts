import { useMemo } from "react";
import { activeCategories } from "../../../../domain/budget";
import { useAppStore } from "../../../../store/appStore";

export function useCategoriesModel() {
  const categories = useAppStore((s) => s.budget.categories);
  const totalTarget = useAppStore((s) => s.budget.totalTarget);
  const setTotalTarget = useAppStore((s) => s.setTotalTarget);
  const groups = useMemo(
    () => ({
      perso: activeCategories(categories, "perso"),
      pro: activeCategories(categories, "pro"),
      archived: categories.filter((c) => c.archived).sort((a, b) => a.label.localeCompare(b.label, "fr")),
    }),
    [categories],
  );
  return { ...groups, totalTarget, setTotalTarget };
}
