import { useAppStore } from "../../store/appStore";
import { useStatementsStore } from "../statements/statementsStore";
import { patchTransactions } from "./patchTransactions";
import { ensureTransactionsReady } from "./transactionsReady";

export async function mergeCategories(fromId: string, toId: string): Promise<boolean> {
  const { categories } = useAppStore.getState().budget;
  if (fromId === toId || !categories.some((c) => c.id === fromId) || !categories.some((c) => c.id === toId)) return false;
  if (!(await ensureTransactionsReady())) return false;
  const moved = useStatementsStore.getState().transactions.filter((t) => t.categoryId === fromId);
  await patchTransactions(moved.map((t) => ({ id: t.id, patch: { categoryId: toId } })));
  return useAppStore.getState().mergeCategory(fromId, toId);
}
