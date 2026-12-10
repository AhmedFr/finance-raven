import type { ExpenseLinkSuggestion } from "../../../../domain/expenseLinks/expenseLinks.types";
import type { Transaction } from "../../../../domain/statements/statements.types";

export interface ExpenseLinkCardProps {
  suggestion: ExpenseLinkSuggestion;
  transaction: Transaction;
  monthText: string;
  busy?: boolean;
  onConfirm: () => void;
}
