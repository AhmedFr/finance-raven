import type { RateLookup } from "../fx/rates.types";
import type { Account, Transaction, TransactionPatch } from "../statements/statements.types";
import type { Debt } from "../debts/debts.types";

export type CategoryScope = "pro" | "perso";

export interface Category {
  id: string;
  label: string;
  scope: CategoryScope;
  monthlyTarget: number | null;
  archived: boolean;
}

export type RuleSign = "debit" | "credit";

export interface CategoryRule {
  id: string;
  match: string;
  categoryId: string;
  accountId: string | null;
  sign: RuleSign | null;
  priority: number;
  createdAt: string;
}

export interface BudgetData {
  categories: Category[];
  rules: CategoryRule[];
  totalTarget: number | null;
  debts: Debt[];
}

export type CategoryInput = Omit<Category, "id" | "archived">;
export type CategoryPatch = Partial<Omit<Category, "id">>;
export type CategoryRuleInput = Omit<CategoryRule, "id" | "priority" | "createdAt">;
export type CategoryRulePatch = Partial<Omit<CategoryRule, "id" | "createdAt">>;

export interface RuleApplication {
  patches: TransactionPatch[];
  byCategory: Record<string, number>;
}

export interface BudgetInput {
  month: string;
  transactions: Transaction[];
  accounts: Account[];
  categories: Category[];
  totalTarget: number | null;
  lookup: RateLookup;
}

export interface BudgetLine {
  categoryId: string;
  label: string;
  scope: CategoryScope;
  archived: boolean;
  actual: number;
  target: number | null;
  avg3: number | null;
  avg12: number | null;
  count: number;
}

export interface UncategorizedItem {
  transaction: Transaction;
  eur: number | null;
}

export interface BudgetMonth {
  month: string;
  lines: BudgetLine[];
  total: number;
  totalTarget: number | null;
  totalAvg3: number | null;
  totalAvg12: number | null;
  uncategorized: UncategorizedItem[];
  uncategorizedOutflow: number;
  unconverted: number;
}

export interface AutoShare {
  month: string;
  total: number;
  auto: number;
  manual: number;
  uncategorized: number;
  share: number | null;
}

export interface RuleDraft {
  match: string;
  categoryId: string;
  accountId: string | null;
  sign: RuleSign | null;
}

export interface CategoryUsage {
  purchases: number;
  subscriptions: number;
  rules: number;
  transactions: number;
}
