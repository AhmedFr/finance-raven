import type { RepaymentSuggestion } from "../../../../domain/debts/debts.types";

export interface RepaymentSuggestionItem {
  suggestion: RepaymentSuggestion;
  label: string;
}

export interface RepaymentSuggestionsProps {
  items: RepaymentSuggestionItem[];
  onConfirm: (suggestion: RepaymentSuggestion) => void;
}
