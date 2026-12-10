import { previewRules } from "../../domain/budget";
import { useAppStore } from "../../store/appStore";
import { useStatementsStore } from "../statements/statementsStore";
import { patchTransactions } from "./patchTransactions";

export async function applyRulesToPast(onlyRuleId?: string): Promise<number> {
  const { rules, categories } = useAppStore.getState().budget;
  const { patches } = previewRules(useStatementsStore.getState().transactions, rules, categories, onlyRuleId);
  await patchTransactions(patches);
  return patches.length;
}
