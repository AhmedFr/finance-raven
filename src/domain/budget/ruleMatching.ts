import { normalizeLabel } from "../statements/normalizeLabel";
import type { Transaction } from "../statements/statements.types";
import type { Category, CategoryRule } from "./budget.types";
import { matchText } from "./matchText";

export function ruleMatches(rule: CategoryRule, tx: Transaction): boolean {
  const needle = normalizeLabel(rule.match);
  if (needle === "" || !matchText(tx).includes(needle)) return false;
  if (rule.accountId !== null && rule.accountId !== tx.accountId) return false;
  if (rule.sign === "debit") return tx.amount < 0;
  if (rule.sign === "credit") return tx.amount > 0;
  return true;
}

export function sortRules(rules: readonly CategoryRule[]): CategoryRule[] {
  return [...rules].sort(
    (a, b) =>
      b.priority - a.priority ||
      normalizeLabel(b.match).length - normalizeLabel(a.match).length ||
      a.createdAt.localeCompare(b.createdAt) ||
      a.id.localeCompare(b.id),
  );
}

export function eligibleRules(rules: readonly CategoryRule[], categories: readonly Category[]): CategoryRule[] {
  const live = new Set(categories.filter((c) => !c.archived).map((c) => c.id));
  return rules.filter((r) => live.has(r.categoryId));
}

export function pickRule(tx: Transaction, rules: readonly CategoryRule[], categories: readonly Category[]): CategoryRule | null {
  return sortRules(eligibleRules(rules, categories)).find((r) => ruleMatches(r, tx)) ?? null;
}
