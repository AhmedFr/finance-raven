import type { ExpenseLinkSuggestion } from "../../../../domain/expenseLinks/expenseLinks.types";
import type { Transaction } from "../../../../domain/statements/statements.types";

export interface ExpenseLinkSuggestionsProps {
  suggestions: ExpenseLinkSuggestion[];
  transactions: Transaction[];
  monthText: string;
  confirmingId: string | null;
  onConfirm: (suggestion: ExpenseLinkSuggestion) => void;
}
