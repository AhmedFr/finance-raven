import type { Debt, DebtSummary, RepaymentInput, RepaymentSuggestion } from "../../../../domain/debts/debts.types";
import type { RepaymentSuggestionItem } from "../RepaymentSuggestions/RepaymentSuggestions.types";

export interface DebtCardProps {
  debt: Debt;
  summary: DebtSummary;
  suggestions: RepaymentSuggestionItem[];
  today: string;
  onEdit: () => void;
  onAddRepayment: (input: RepaymentInput) => void;
  onRemoveRepayment: (id: string) => void;
  onConfirmSuggestion: (suggestion: RepaymentSuggestion) => void;
}
