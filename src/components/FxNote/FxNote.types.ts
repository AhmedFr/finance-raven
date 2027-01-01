import type { FxQuotes } from "../../domain/fx/quotes.types";
import type { ForeignCurrency } from "../../domain/model.types";

export interface FxNoteProps {
  quotes: FxQuotes;
  currencies: ForeignCurrency[];
}
