import { useAppStore } from "../../store/appStore";
import { useStatementsStore } from "../statements/statementsStore";

export function removeCategoryIfUnused(id: string): boolean {
  if (useStatementsStore.getState().transactions.some((t) => t.categoryId === id)) return false;
  return useAppStore.getState().removeCategory(id);
}
