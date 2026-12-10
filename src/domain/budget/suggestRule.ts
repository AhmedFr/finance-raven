import { normalizeLabel } from "../statements/normalizeLabel";
import type { Transaction } from "../statements/statements.types";
import { RULE_STOP_WORDS } from "./budget.constants";
import type { RuleDraft } from "./budget.types";

export function suggestRuleMatch(tx: Pick<Transaction, "rawLabel" | "counterparty">): string {
  const source = tx.counterparty !== null && tx.counterparty.trim() !== "" ? tx.counterparty : tx.rawLabel;
  const full = normalizeLabel(source);
  const kept = full.split(" ").filter((t) => t !== "" && !/\d/.test(t) && !RULE_STOP_WORDS.includes(t));
  return kept.length === 0 ? full : kept.join(" ");
}

export function ruleDraftFromTransaction(tx: Transaction, categoryId: string): RuleDraft {
  return {
    match: suggestRuleMatch(tx),
    categoryId,
    accountId: null,
    sign: tx.amount < 0 ? "debit" : tx.amount > 0 ? "credit" : null,
  };
}
