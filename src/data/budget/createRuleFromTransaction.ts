import type { CategoryRule, RuleDraft } from "../../domain/budget/budget.types";
import { useAppStore } from "../../store/appStore";
import { patchTransactions } from "./patchTransactions";

export async function createRuleFromTransaction(transactionId: string, draft: RuleDraft): Promise<CategoryRule> {
  const rule = useAppStore.getState().addRule(draft);
  try {
    await patchTransactions([{ id: transactionId, patch: { categoryId: draft.categoryId, categoryRuleId: rule.id } }]);
  } catch (error) {
    useAppStore.getState().removeRule(rule.id);
    throw error;
  }
  return rule;
}
