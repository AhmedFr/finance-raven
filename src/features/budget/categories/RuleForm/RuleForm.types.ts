import type { Account } from "../../../../domain/statements/statements.types";
import type { Category, CategoryRule, CategoryRuleInput } from "../../../../domain/budget/budget.types";

export interface RuleDraftFields {
  match: string;
  categoryId: string;
  accountId: string;
  sign: "" | "debit" | "credit";
}

export interface RuleFormProps {
  initial: CategoryRule | null;
  categories: Category[];
  accounts: Account[];
  onSubmit: (input: CategoryRuleInput) => void;
  onCancel: () => void;
}
