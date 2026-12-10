import { useState } from "react";
import { useStatementsData } from "../../../../data/statements";
import { mergeCategories, removeCategoryIfUnused, useCategoryUsage } from "../../../../data/budget";
import type { CategoryInput } from "../../../../domain/budget/budget.types";
import { useAppStore } from "../../../../store/appStore";
import type { CategorySheetProps } from "./CategorySheet.types";

export function useCategorySheet({ state, onClose }: CategorySheetProps) {
  const categories = useAppStore((s) => s.budget.categories);
  const addCategory = useAppStore((s) => s.addCategory);
  const updateCategory = useAppStore((s) => s.updateCategory);
  const setCategoryArchived = useAppStore((s) => s.setCategoryArchived);
  const [error, setError] = useState<string | null>(null);
  const editing = state.mode === "edit" ? categories.find((c) => c.id === state.id) ?? null : null;
  const loaded = useStatementsData().status === "ready";
  const usage = useCategoryUsage(editing?.id ?? "");
  const others = editing ? categories.filter((c) => c.id !== editing.id) : [];

  const close = () => { setError(null); onClose(); };
  const save = (input: CategoryInput) => {
    if (editing) updateCategory(editing.id, input);
    else addCategory(input);
    close();
  };
  const toggleArchive = () => {
    if (!editing) return;
    setCategoryArchived(editing.id, !editing.archived);
    close();
  };
  const merge = async (toId: string) => {
    if (!editing) return;
    try {
      if (await mergeCategories(editing.id, toId)) close();
      else setError("La fusion n'a pas pu être faite.");
    } catch { setError("La fusion a échoué, réessaie."); }
  };
  const remove = () => {
    if (!editing) return;
    if (removeCategoryIfUnused(editing.id)) close();
    else setError("Cette catégorie est utilisée, elle ne peut pas être supprimée.");
  };
  return { editing, usage, loaded, others, error, close, save, toggleArchive, merge, remove };
}
