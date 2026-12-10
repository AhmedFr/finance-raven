import type { Account, Transaction } from "../statements/statements.types";
import type { RateLookup } from "../fx/rates.types";
import type { ExpenseScope, ExpensesData, FxToEur, Purchase } from "../expenses/expenses.types";

export type ExpenseLinkKind = "purchase" | "subscription";

export interface ExpenseRefParts {
  kind: ExpenseLinkKind;
  targetId: string;
}

export interface ExpenseLinkSuggestion {
  id: string;
  kind: ExpenseLinkKind;
  transactionId: string;
  targetId: string;
  targetLabel: string;
  month: string;
  score: number;
}

export interface ExpenseLinkInput {
  transactions: Transaction[];
  accounts: Account[];
  expenses: ExpensesData;
  fx: FxToEur;
  lookup: RateLookup;
  excludedTransactionIds: ReadonlySet<string>;
}

export interface UnlinkedExpense {
  kind: ExpenseLinkKind;
  targetId: string;
  label: string;
  scope: ExpenseScope;
  eur: number;
}

export type PurchaseDraft = Omit<Purchase, "id">;
