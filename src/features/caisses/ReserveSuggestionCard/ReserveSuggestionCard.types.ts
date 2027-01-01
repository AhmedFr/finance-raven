import type { ReserveSuggestion } from "../../../domain/forecast";
import type { FxQuotes } from "../../../domain/fx/quotes.types";
import type { ForeignCurrency } from "../../../domain/model.types";

export type ReserveApplyState = "available" | "to_save" | "saved" | "no_envelope";

export interface ReserveSuggestionCardProps {
  year: number;
  currentYear: number;
  microExitYear: number | null;
  suggestion: ReserveSuggestion | null;
  state: ReserveApplyState;
  quotes: FxQuotes;
  currencies: ForeignCurrency[];
  onApply: () => void;
}
