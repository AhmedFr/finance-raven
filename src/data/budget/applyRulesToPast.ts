import { previewRules } from "../../domain/budget";
import { useAppStore } from "../../store/appStore";
import { useStatementsStore } from "../statements/statementsStore";
import { patchTransactions } from "./patchTransactions";
import { ensureTransactionsReady } from "./transactionsReady";

export async function applyRulesToPast(onlyRuleId?: string): Promise<number> {
  if (!(await ensureTransactionsReady())) throw new Error("Les transactions ne sont pas chargées.");
  const { rules, categories } = useAppStore.getState().budget;
  const { patches } = previewRules(useStatementsStore.getState().transactions, rules, categories, onlyRuleId);
  await patchTransactions(patches);
  return patches.length;
}
