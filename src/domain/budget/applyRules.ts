import type { Transaction, TransactionPatch } from "../statements/statements.types";
import type { Category, CategoryRule, RuleApplication } from "./budget.types";
import { pickRule } from "./ruleMatching";

const isOpen = (tx: Transaction): boolean => tx.categoryId === null && tx.transferPairId === null;

export function categorizeNew(transactions: readonly Transaction[], rules: readonly CategoryRule[], categories: readonly Category[]): Transaction[] {
  return transactions.map((tx) => {
    if (!isOpen(tx)) return tx;
    const rule = pickRule(tx, rules, categories);
    return rule ? { ...tx, categoryId: rule.categoryId, categoryRuleId: rule.id } : tx;
  });
}

export function previewRules(
  transactions: readonly Transaction[],
  rules: readonly CategoryRule[],
  categories: readonly Category[],
  onlyRuleId?: string,
): RuleApplication {
  const scoped = onlyRuleId === undefined ? rules : rules.filter((r) => r.id === onlyRuleId);
  const patches: TransactionPatch[] = [];
  const byCategory: Record<string, number> = {};
  for (const tx of transactions) {
    if (!isOpen(tx)) continue;
    const rule = pickRule(tx, scoped, categories);
    if (!rule) continue;
    patches.push({ id: tx.id, patch: { categoryId: rule.categoryId, categoryRuleId: rule.id } });
    byCategory[rule.categoryId] = (byCategory[rule.categoryId] ?? 0) + 1;
  }
  return { patches, byCategory };
}

export const manualCategoryPatch = (id: string, categoryId: string | null): TransactionPatch => ({
  id,
  patch: { categoryId, categoryRuleId: null },
});
