import { useAppStore } from "../../store/appStore";
import { useStatementsStore } from "../statements/statementsStore";
import { transactionsReady } from "./transactionsReady";

export function removeCategoryIfUnused(id: string): boolean {
  if (!transactionsReady()) return false;
  if (useStatementsStore.getState().transactions.some((t) => t.categoryId === id)) return false;
  return useAppStore.getState().removeCategory(id);
}
