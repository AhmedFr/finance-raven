import type { Entry } from "../../../../domain/model.types";
import type { Suggestion } from "../../../../domain/reconciliation/reconciliation.types";
import type { Transaction } from "../../../../domain/statements/statements.types";

export interface SuggestionCardProps {
  suggestion: Suggestion;
  transaction: Transaction;
  entry: Entry | null;
  busy?: boolean;
  onConfirm: () => void;
}
